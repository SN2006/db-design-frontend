import { useState, useEffect } from 'react';
import { groupsAPI } from '../../utils/api';
import CourseDetailsModal from './CourseDetailsModal';

function AvailableGroupsTab() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    loadAvailableGroups();
  }, []);

  const loadAvailableGroups = async () => {
    try {
      setLoading(true);
      const response = await groupsAPI.getAvailable();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      } else {
        alert('Помилка завантаження доступних груп');
      }
    } catch (error) {
      console.error('Error loading available groups:', error);
      alert('Помилка завантаження доступних груп');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      const response = await groupsAPI.join(groupId);
      if (response.ok) {
        alert('Ви успішно записалися на групу!');
        loadAvailableGroups();
      } else {
        const error = await response.text();
        alert(`Помилка: ${error}`);
      }
    } catch (error) {
      console.error('Error joining group:', error);
      alert('Помилка запису на групу');
    }
  };

  const getLevelBadgeColor = (level) => {
    switch (level) {
      case 'ПОЧАТКОВИЙ':
        return 'bg-green-100 text-green-800';
      case 'ПРОСУНУТИЙ':
        return 'bg-blue-100 text-blue-800';
      case 'ПРОФЕСІЙНИЙ':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Завантаження доступних груп...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Доступні групи</h2>

      {groups.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Немає доступних груп</p>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => (
            <div
              key={group.id}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow bg-white"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {group.course.name}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelBadgeColor(group.course.level)}`}>
                      {group.course.level}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-3">{group.course.description}</p>

                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Початок: {new Date(group.startDate).toLocaleDateString('uk-UA')}
                    </div>
                    <div>
                      Група #{group.id}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => setSelectedCourse(group.course.name)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    Подробиці
                  </button>
                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    Записатися
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCourse && (
        <CourseDetailsModal
          courseName={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
}

export default AvailableGroupsTab;

