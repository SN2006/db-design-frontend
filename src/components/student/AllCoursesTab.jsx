import { useState, useEffect } from 'react';
import { coursesAPI } from '../../utils/api';
import CourseDetailsModal from './CourseDetailsModal';

function AllCoursesTab() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      } else {
        alert('Помилка завантаження курсів');
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      alert('Помилка завантаження курсів');
    } finally {
      setLoading(false);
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
    return <div className="text-center py-8">Завантаження курсів...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Всі курси</h2>

      {courses.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Курси відсутні</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-white to-gray-50"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-xl font-semibold text-gray-900 flex-1">
                  {course.name}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelBadgeColor(course.level)}`}>
                  {course.level}
                </span>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-3">
                {course.description}
              </p>

              <div className="flex items-center text-sm text-gray-500 mb-4">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Тривалість: {course.duration}
              </div>

              <button
                onClick={() => setSelectedCourse(course.name)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition"
              >
                Подробиці
              </button>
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

export default AllCoursesTab;

