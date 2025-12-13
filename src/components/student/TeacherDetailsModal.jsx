import { useState, useEffect } from 'react';
import { teachersAPI } from '../../utils/api';
import Modal from '../Modal';

function TeacherDetailsModal({ teacherId, onClose }) {
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeacher();
  }, [teacherId]);

  const loadTeacher = async () => {
    try {
      setLoading(true);
      const response = await teachersAPI.getById(teacherId);
      if (response.ok) {
        const data = await response.json();
        setTeacher(data);
      }
    } catch (error) {
      console.error('Error loading teacher:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Деталі викладача">
      <div>

        {loading ? (
          <p className="text-center py-8 text-gray-500">Завантаження...</p>
        ) : teacher ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Ім'я</h3>
              <p className="text-gray-700">{teacher.firstName} {teacher.lastName}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Email</h3>
              <p className="text-gray-700">{teacher.email}</p>
            </div>
            {teacher.birthday && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Дата народження</h3>
                <p className="text-gray-700">{new Date(teacher.birthday).toLocaleDateString('uk-UA')}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">Викладача не знайдено</p>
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

export default TeacherDetailsModal;

