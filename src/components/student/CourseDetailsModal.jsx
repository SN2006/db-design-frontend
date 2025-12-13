import { useState, useEffect } from 'react';
import { coursesAPI, groupsAPI } from '../../utils/api';
import Modal from '../Modal';

function CourseDetailsModal({ courseName, onClose }) {
  const [course, setCourse] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourseDetails();
    loadCourseGroups();
  }, [courseName]);

  const loadCourseDetails = async () => {
    try {
      const response = await coursesAPI.getByName(courseName);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      }
    } catch (error) {
      console.error('Error loading course details:', error);
    }
  };

  const loadCourseGroups = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getGroups(courseName);
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (error) {
      console.error('Error loading course groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      const response = await groupsAPI.join(groupId);
      if (response.ok) {
        alert('Ви успішно записалися на групу!');
        loadCourseGroups();
      } else {
        const error = await response.text();
        alert(`Помилка: ${error}`);
      }
    } catch (error) {
      console.error('Error joining group:', error);
      alert('Помилка запису на групу');
    }
  };

  const parseDuration = (duration) => {
    if (!duration) return duration;

    const parts = duration.split(' ');
    let result = [];

    for (let i = 0; i < parts.length; i += 2) {
      const value = parts[i];
      const unit = parts[i + 1];

      if (unit?.includes('year')) {
        result.push(`${value} ${value === '1' ? 'рік' : 'роки'}`);
      } else if (unit?.includes('mon')) {
        result.push(`${value} ${value === '1' ? 'місяць' : 'місяці'}`);
      } else if (unit?.includes('day')) {
        result.push(`${value} ${value === '1' ? 'день' : 'дні'}`);
      }
    }

    return result.join(' ');
  };

  if (!course) {
    return (
      <Modal onClose={onClose}>
        <div className="text-center py-8">Завантаження...</div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={true} onClose={onClose} title={course?.name || 'Завантаження...'}>
      <div className="max-h-[80vh] overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Опис</h3>
            <p className="text-gray-700">{course.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Рівень</h3>
              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {course.level}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Тривалість</h3>
              <p className="text-gray-700">{parseDuration(course.duration)}</p>
            </div>
          </div>

          {course.topics && course.topics.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Теми курсу</h3>
              <div className="flex flex-wrap gap-2">
                {course.topics.map((topic) => (
                  <span
                    key={topic.id}
                    className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                  >
                    {topic.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {course.teachers && course.teachers.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Викладачі</h3>
              <div className="space-y-2">
                {course.teachers.map((teacher) => (
                  <div key={teacher.id} className="bg-gray-50 p-3 rounded-lg">
                    <p className="font-medium">
                      {teacher.firstName} {teacher.lastName}
                    </p>
                    <p className="text-sm text-gray-600">{teacher.email}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold mb-2">Доступні групи</h3>
            {loading ? (
              <p className="text-gray-500">Завантаження груп...</p>
            ) : groups.length === 0 ? (
              <p className="text-gray-500">Немає доступних груп</p>
            ) : (
              <div className="space-y-3">
                {groups.map((group) => (
                  <div
                    key={group.id}
                    className="border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:bg-gray-50 transition"
                  >
                    <div>
                      <p className="font-medium">Група #{group.id}</p>
                      <p className="text-sm text-gray-600">
                        Початок: {new Date(group.startDate).toLocaleDateString('uk-UA')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleJoinGroup(group.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                    >
                      Записатися
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition"
          >
            Закрити
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default CourseDetailsModal;

