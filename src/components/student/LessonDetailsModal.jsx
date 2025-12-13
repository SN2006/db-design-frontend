import { useState, useEffect } from 'react';
import { lessonsAPI } from '../../utils/api';
import Modal from '../Modal';

function LessonDetailsModal({ lessonName, onClose }) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLesson();
  }, [lessonName]);

  const loadLesson = async () => {
    try {
      setLoading(true);
      const response = await lessonsAPI.getByName(lessonName);
      if (response.ok) {
        const data = await response.json();
        setLesson(data);
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Деталі уроку">
      <div>

        {loading ? (
          <p className="text-center py-8 text-gray-500">Завантаження...</p>
        ) : lesson ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Назва</h3>
              <p className="text-gray-700">{lesson.name}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Опис</h3>
              <p className="text-gray-700">{lesson.description}</p>
            </div>
            {lesson.topic && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Тема</h3>
                <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                  {lesson.topic.name}
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">Урок не знайдено</p>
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

export default LessonDetailsModal;

