import { useState, useEffect } from 'react';
import { homeworkSolutionsAPI } from '../../utils/api';
import Modal from '../Modal';

function HomeworkDetailsModal({ homeworkId, onClose }) {
  const [solutions, setSolutions] = useState([]);
  const [newSolution, setNewSolution] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadMySolutions();
  }, [homeworkId]);

  const loadMySolutions = async () => {
    try {
      setLoading(true);
      const response = await homeworkSolutionsAPI.getMyByHomework(homeworkId);
      if (response.ok) {
        const data = await response.json();
        setSolutions(data);
      }
    } catch (error) {
      console.error('Error loading solutions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newSolution.trim()) {
      alert('Будь ласка, введіть рішення');
      return;
    }

    try {
      setSubmitting(true);
      const response = await homeworkSolutionsAPI.submit({
        homeworkId,
        solution: newSolution.trim(),
      });

      if (response.ok) {
        alert('Рішення успішно відправлено!');
        setNewSolution('');
        loadMySolutions();
      } else {
        const error = await response.text();
        alert(`Помилка: ${error}`);
      }
    } catch (error) {
      console.error('Error submitting solution:', error);
      alert('Помилка відправки рішення');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ПЕРЕВІРЕНО':
        return 'bg-green-100 text-green-800';
      case 'НЕ ПЕРЕВІРЕНО':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Домашнє завдання">
      <div className="max-h-[80vh] overflow-y-auto">

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-3">Відправити рішення</h3>
          <form onSubmit={handleSubmit}>
            <textarea
              value={newSolution}
              onChange={(e) => setNewSolution(e.target.value)}
              placeholder="Введіть ваше рішення (наприклад, посилання на репозиторій)"
              className="w-full border border-gray-300 rounded-lg p-3 mb-3 min-h-[100px]"
              disabled={submitting}
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50"
            >
              {submitting ? 'Відправка...' : 'Відправити'}
            </button>
          </form>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Мої спроби</h3>
          {loading ? (
            <p className="text-center py-4 text-gray-500">Завантаження...</p>
          ) : solutions.length === 0 ? (
            <p className="text-center py-4 text-gray-500">Ви ще не відправляли рішень</p>
          ) : (
            <div className="space-y-4">
              {solutions.map((solution) => (
                <div key={solution.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">Спроба #{solution.id}</p>
                      <p className="text-gray-900 break-words">{solution.solution}</p>
                    </div>
                    <span className={`ml-3 px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(solution.status)}`}>
                      {solution.status}
                    </span>
                  </div>

                  {solution.status === 'ПЕРЕВІРЕНО' && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Оцінка:</span>
                        <span className="text-lg font-bold text-blue-600">{solution.grade}/100</span>
                      </div>
                      {solution.feedback && (
                        <div>
                          <span className="text-sm font-medium text-gray-700">Відгук:</span>
                          <p className="text-sm text-gray-600 mt-1">{solution.feedback}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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

export default HomeworkDetailsModal;

