import { useState, useEffect } from 'react';
import { studentsAPI } from '../../utils/api';
import Modal from '../Modal';

function StudentDetailsModal({ studentId, onClose }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudent();
  }, [studentId]);

  const loadStudent = async () => {
    try {
      setLoading(true);
      const response = await studentsAPI.getById(studentId);
      if (response.ok) {
        const data = await response.json();
        setStudent(data);
      }
    } catch (error) {
      console.error('Error loading student:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Деталі студента">
      <div>

        {loading ? (
          <p className="text-center py-8 text-gray-500">Завантаження...</p>
        ) : student ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Ім'я</h3>
              <p className="text-gray-700">{student.firstName} {student.lastName}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Email</h3>
              <p className="text-gray-700">{student.email}</p>
            </div>
            {student.birthday && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Дата народження</h3>
                <p className="text-gray-700">{new Date(student.birthday).toLocaleDateString('uk-UA')}</p>
              </div>
            )}

            {student.achievements && student.achievements.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Досягнення</h3>
                <div className="space-y-3">
                  {student.achievements.map((achievement, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gradient-to-r from-yellow-50 to-orange-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{achievement.courseName}</p>
                          <p className="text-sm text-gray-600">Група #{achievement.groupId}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-orange-600">{achievement.averageGrade.toFixed(1)}</p>
                          <p className="text-xs text-gray-500">середній бал</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">Студента не знайдено</p>
        )}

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

export default StudentDetailsModal;

