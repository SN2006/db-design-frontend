import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  storage,
  groupsAPI,
  schedulesAPI,
  lessonsAPI,
  homeworksAPI,
  teachersAPI,
  topicsAPI
} from '../utils/api';
import Modal from '../components/Modal';

function TeacherPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('groups');

  useEffect(() => {
    const userData = storage.getUser();
    if (!userData || userData.role !== 'TEACHER') {
      navigate('/login');
      return;
    }
    setUser(userData);
  }, [navigate]);

  const handleLogout = () => {
    storage.logout();
    navigate('/');
  };

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Завантаження...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Панель викладача</h1>
            <p className="text-sm text-gray-600">
              {user.firstName} {user.lastName} ({user.email})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
          >
            Вийти
          </button>
        </div>
      </header>

      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'groups', label: 'Мої групи' },
              { id: 'lessons', label: 'Уроки' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'groups' && <MyGroupsSection />}
        {activeTab === 'lessons' && <LessonsSection />}
      </main>
    </div>
  );
}

function MyGroupsSection() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showGroupDetailsModal, setShowGroupDetailsModal] = useState(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const response = await groupsAPI.getMyGroups();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (_err) {
      console.error('Error loading groups:', _err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewGroupDetails = (group) => {
    setSelectedGroup(group);
    setShowGroupDetailsModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('uk-UA');
  };

  const parseDuration = (duration) => {
    if (!duration) return { years: 0, months: 0, days: 0 };
    const result = { years: 0, months: 0, days: 0 };
    const yearMatch = duration.match(/(\d+)\s+years?/);
    if (yearMatch) result.years = parseInt(yearMatch[1]);
    const monthMatch = duration.match(/(\d+)\s+mons?/);
    if (monthMatch) result.months = parseInt(monthMatch[1]);
    const dayMatch = duration.match(/(\d+)\s+days?/);
    if (dayMatch) result.days = parseInt(dayMatch[1]);
    return result;
  };

  const displayDuration = (duration) => {
    const parts = parseDuration(duration);
    const result = [];
    if (parts.years > 0) {
      result.push(`${parts.years} ${parts.years === 1 ? 'рік' : parts.years < 5 ? 'роки' : 'років'}`);
    }
    if (parts.months > 0) {
      result.push(`${parts.months} ${parts.months === 1 ? 'місяць' : parts.months < 5 ? 'місяці' : 'місяців'}`);
    }
    if (parts.days > 0) {
      result.push(`${parts.days} ${parts.days === 1 ? 'день' : parts.days < 5 ? 'дні' : 'днів'}`);
    }
    return result.length > 0 ? result.join(' ') : 'Не вказано';
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Мої групи</h2>

      {groups.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">У вас немає груп</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => (
            <div
              key={group.id}
              onClick={() => handleViewGroupDetails(group)}
              className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6"
            >
              <h3 className="text-lg font-semibold text-blue-600 mb-2">{group.course.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{group.course.description}</p>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Рівень:</span> {group.course.level}</p>
                <p><span className="font-medium">Тривалість:</span> {displayDuration(group.course.duration)}</p>
                <p><span className="font-medium">Дата початку:</span> {formatDate(group.startDate)}</p>
                <p>
                  <span className={`px-2 py-1 rounded text-xs ${group.isFinished ? 'bg-gray-200 text-gray-700' : 'bg-green-200 text-green-700'}`}>
                    {group.isFinished ? 'Завершено' : 'Активна'}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showGroupDetailsModal}
        onClose={() => {
          setShowGroupDetailsModal(false);
          setSelectedGroup(null);
        }}
        title={`Група: ${selectedGroup?.course.name || ''}`}
      >
        {selectedGroup && <GroupDetailsContent group={selectedGroup} />}
      </Modal>
    </div>
  );
}

function GroupDetailsContent({ group }) {
  const [activeSubTab, setActiveSubTab] = useState('schedule');

  return (
    <div className="space-y-4">
      <div className="border-b">
        <nav className="flex space-x-4">
          {[
            { id: 'schedule', label: 'Розклад' },
            { id: 'homeworks', label: 'Домашні завдання' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeSubTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeSubTab === 'schedule' && <ScheduleTab groupId={group.id} />}
      {activeSubTab === 'homeworks' && <HomeworksTab groupId={group.id} />}
    </div>
  );
}

function ScheduleTab({ groupId }) {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);

  useEffect(() => {
    loadSchedule();
  }, [groupId]);

  const loadSchedule = async () => {
    try {
      const response = await schedulesAPI.getByGroup(groupId);
      if (response.ok) {
        const data = await response.json();
        setSchedule(data);
      }
    } catch (_err) {
      console.error('Error loading schedule:', _err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewLesson = async (lessonName) => {
    try {
      const response = await lessonsAPI.getByName(lessonName);
      if (response.ok) {
        const data = await response.json();
        setSelectedLesson(data);
        setShowLessonModal(true);
      }
    } catch (_err) {
      console.error('Error loading lesson:', _err);
    }
  };

  const handleViewTeacher = async (teacherId) => {
    try {
      const response = await teachersAPI.getById(teacherId);
      if (response.ok) {
        const data = await response.json();
        setSelectedTeacher(data);
        setShowTeacherModal(true);
      }
    } catch (_err) {
      console.error('Error loading teacher:', _err);
    }
  };

  const formatDateTime = (dateTimeString) => {
    return new Date(dateTimeString).toLocaleString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) return <div>Завантаження розкладу...</div>;

  return (
    <div className="space-y-4">
      {schedule.length === 0 ? (
        <p className="text-gray-600">Розклад порожній</p>
      ) : (
        <div className="space-y-3">
          {schedule.map((item, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">{formatDateTime(item.dateTime)}</p>
              <p className="font-semibold mb-1">
                <button
                  onClick={() => handleViewLesson(item.lesson.name)}
                  className="text-blue-600 hover:text-blue-900"
                >
                  {item.lesson.name}
                </button>
              </p>
              <p className="text-sm text-gray-700 mb-2">{item.lesson.description}</p>
              <p className="text-sm">
                Викладач:{' '}
                <button
                  onClick={() => handleViewTeacher(item.teacher.id)}
                  className="text-blue-600 hover:text-blue-900"
                >
                  {item.teacher.firstName} {item.teacher.lastName}
                </button>
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showLessonModal}
        onClose={() => {
          setShowLessonModal(false);
          setSelectedLesson(null);
        }}
        title="Деталі уроку"
      >
        {selectedLesson && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Назва</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLesson.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Тема</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLesson.topic.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Опис</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLesson.description}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Тривалість</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLesson.duration}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showTeacherModal}
        onClose={() => {
          setShowTeacherModal(false);
          setSelectedTeacher(null);
        }}
        title="Інформація про викладача"
      >
        {selectedTeacher && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Ім'я</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTeacher.firstName} {selectedTeacher.lastName}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTeacher.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Дата народження</label>
              <p className="mt-1 text-sm text-gray-900">{new Date(selectedTeacher.birthday).toLocaleDateString('uk-UA')}</p>
            </div>
            {selectedTeacher.experience && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Досвід</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.experience}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function HomeworksTab({ groupId }) {
  const [homeworks, setHomeworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingHomework, setEditingHomework] = useState(null);
  const [formData, setFormData] = useState({
    lessonId: '',
    groupId: groupId,
    name: '',
    deadline: '',
  });
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState('');
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [showSolutionsModal, setShowSolutionsModal] = useState(false);

  useEffect(() => {
    loadHomeworks();
    loadLessons();
  }, [groupId]);

  const loadHomeworks = async () => {
    try {
      const response = await homeworksAPI.getByGroup(groupId);
      if (response.ok) {
        const data = await response.json();
        setHomeworks(data);
      }
    } catch (_err) {
      console.error('Error loading homeworks:', _err);
    } finally {
      setLoading(false);
    }
  };

  const loadLessons = async () => {
    try {
      const response = await lessonsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      }
    } catch (_err) {
      console.error('Error loading lessons:', _err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    const selectedDate = new Date(formData.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate <= today) {
      setError('Дедлайн має бути майбутньою датою');
      return;
    }

    try {
      const response = await homeworksAPI.create({ ...formData, groupId });
      if (response.ok) {
        setFormData({ lessonId: '', groupId: groupId, name: '', deadline: '' });
        setShowCreateForm(false);
        loadHomeworks();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення домашнього завдання');
      }
    } catch {
      setError('Помилка створення домашнього завдання');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');

    const selectedDate = new Date(formData.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate <= today) {
      setError('Дедлайн має бути майбутньою датою');
      return;
    }

    try {
      const response = await homeworksAPI.update(editingHomework.id, { ...formData, groupId });
      if (response.ok) {
        setEditingHomework(null);
        setFormData({ lessonId: '', groupId: groupId, name: '', deadline: '' });
        loadHomeworks();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка оновлення домашнього завдання');
      }
    } catch {
      setError('Помилка оновлення домашнього завдання');
    }
  };

  const handleViewSolutions = (homework) => {
    setSelectedHomework(homework);
    setShowSolutionsModal(true);
  };

  if (loading) return <div>Завантаження завдань...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Домашні завдання</h3>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingHomework(null);
            setFormData({ lessonId: '', groupId: groupId, name: '', deadline: '' });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition text-sm"
        >
          {showCreateForm ? 'Скасувати' : 'Додати завдання'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      {(showCreateForm || editingHomework) && (
        <form
          onSubmit={editingHomework ? handleUpdate : handleCreate}
          className="bg-gray-50 p-4 rounded-lg space-y-3"
        >
          <h4 className="font-semibold text-sm">
            {editingHomework ? 'Редагувати завдання' : 'Створити завдання'}
          </h4>
          <select
            value={formData.lessonId}
            onChange={(e) => setFormData({ ...formData, lessonId: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            required
          >
            <option value="">Оберіть урок</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Назва завдання"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            required
            maxLength={255}
          />
          <input
            type="date"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            min={new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0]}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            required
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition text-sm"
            >
              {editingHomework ? 'Оновити' : 'Створити'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingHomework(null);
                setShowCreateForm(false);
                setFormData({ lessonId: '', groupId: groupId, name: '', deadline: '' });
                setError('');
              }}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition text-sm"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      {homeworks.length === 0 ? (
        <p className="text-gray-600 text-sm">Немає домашніх завдань</p>
      ) : (
        <div className="space-y-2">
          {homeworks.map((homework) => (
            <div key={homework.id} className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{homework.name}</h4>
                  <p className="text-xs text-gray-600">
                    Дедлайн: {new Date(homework.deadline).toLocaleDateString('uk-UA')}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleViewSolutions(homework)}
                    className="text-green-600 hover:text-green-900 text-sm"
                  >
                    Розв'язки
                  </button>
                  <button
                    onClick={() => {
                      setEditingHomework(homework);
                      setFormData({
                        lessonId: homework.lessonId || '',
                        groupId: groupId,
                        name: homework.name,
                        deadline: homework.deadline,
                      });
                      setShowCreateForm(false);
                      setError('');
                    }}
                    className="text-blue-600 hover:text-blue-900 text-sm"
                  >
                    Редагувати
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showSolutionsModal}
        onClose={() => {
          setShowSolutionsModal(false);
          setSelectedHomework(null);
        }}
        title={`Розв'язки: ${selectedHomework?.name || ''}`}
      >
        {selectedHomework && <HomeworkSolutionsContent homework={selectedHomework} />}
      </Modal>
    </div>
  );
}

function HomeworkSolutionsContent({ homework }) {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [evaluatingId, setEvaluatingId] = useState(null);
  const [evaluationData, setEvaluationData] = useState({ grade: '', feedback: '' });
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showStudentModal, setShowStudentModal] = useState(false);

  useEffect(() => {
    loadSolutions();
  }, [homework.id]);

  const loadSolutions = async () => {
    try {
      const token = storage.getToken();
      const response = await fetch(`http://localhost:8080/homework-solutions/by-homework/${homework.id}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': token }),
        },
      });
      if (response.ok) {
        const data = await response.json();
        setSolutions(data);
      }
    } catch (_err) {
      console.error('Error loading solutions:', _err);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (solutionId) => {
    setError('');
    try {
      const token = storage.getToken();
      const response = await fetch(`http://localhost:8080/homework-solutions/${solutionId}/evaluate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': token }),
        },
        body: JSON.stringify(evaluationData),
      });
      if (response.ok) {
        setEvaluatingId(null);
        setEvaluationData({ grade: '', feedback: '' });
        loadSolutions();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка оцінювання розв\'язку');
      }
    } catch {
      setError('Помилка оцінювання розв\'язку');
    }
  };

  const handleViewStudent = async (studentId) => {
    try {
      const token = storage.getToken();
      const response = await fetch(`http://localhost:8080/students/${studentId}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': token }),
        },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedStudent(data);
        setShowStudentModal(true);
      }
    } catch (_err) {
      console.error('Error loading student:', _err);
    }
  };

  if (loading) return <div>Завантаження розв'язків...</div>;

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      {solutions.length === 0 ? (
        <p className="text-gray-600 text-sm">Немає розв'язків</p>
      ) : (
        <div className="space-y-3">
          {solutions.map((solution) => (
            <div key={solution.id} className="border p-4 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <button
                  onClick={() => handleViewStudent(solution.student.id)}
                  className="text-blue-600 hover:text-blue-900 font-semibold text-sm"
                >
                  {solution.student.firstName} {solution.student.lastName}
                </button>
                <span className={`px-2 py-1 rounded text-xs ${
                  solution.status === 'ПЕРЕВІРЕНО' ? 'bg-green-200 text-green-700' : 'bg-yellow-200 text-yellow-700'
                }`}>
                  {solution.status}
                </span>
              </div>

              <div className="bg-gray-50 p-3 rounded mb-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Розв'язок:</label>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{solution.solution}</p>
              </div>

              {solution.status === 'ПЕРЕВІРЕНО' ? (
                <div className="space-y-2">
                  <p className="text-sm"><span className="font-medium">Оцінка:</span> {solution.grade}/100</p>
                  <p className="text-sm"><span className="font-medium">Відгук:</span> {solution.feedback}</p>
                </div>
              ) : (
                evaluatingId === solution.id ? (
                  <div className="space-y-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Оцінка (0-100)"
                      value={evaluationData.grade}
                      onChange={(e) => setEvaluationData({ ...evaluationData, grade: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                    <textarea
                      placeholder="Відгук"
                      value={evaluationData.feedback}
                      onChange={(e) => setEvaluationData({ ...evaluationData, feedback: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                      rows={3}
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEvaluate(solution.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Оцінити
                      </button>
                      <button
                        onClick={() => {
                          setEvaluatingId(null);
                          setEvaluationData({ grade: '', feedback: '' });
                        }}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-1 rounded text-sm"
                      >
                        Скасувати
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setEvaluatingId(solution.id)}
                    className="text-blue-600 hover:text-blue-900 text-sm"
                  >
                    Оцінити
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showStudentModal}
        onClose={() => {
          setShowStudentModal(false);
          setSelectedStudent(null);
        }}
        title="Профіль студента"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Ім'я</label>
                <p className="mt-1 text-sm text-gray-900">{selectedStudent.firstName} {selectedStudent.lastName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="mt-1 text-sm text-gray-900">{selectedStudent.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Дата народження</label>
                <p className="mt-1 text-sm text-gray-900">{new Date(selectedStudent.birthday).toLocaleDateString('uk-UA')}</p>
              </div>
            </div>

            {selectedStudent.achievements && selectedStudent.achievements.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Досягнення</label>
                <div className="space-y-2">
                  {selectedStudent.achievements.map((achievement, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded">
                      <p className="font-semibold text-sm">{achievement.courseName}</p>
                      <p className="text-xs text-gray-600">Середня оцінка: {achievement.averageGrade.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function LessonsSection() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [formData, setFormData] = useState({
    lessonName: '',
    topicName: '',
    description: '',
    duration: '',
  });
  const [durationParts, setDurationParts] = useState({ hours: 0, minutes: 0 });
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadLessons();
    loadTopics();
  }, []);

  const loadLessons = async () => {
    try {
      const response = await lessonsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      }
    } catch (_err) {
      console.error('Error loading lessons:', _err);
    } finally {
      setLoading(false);
    }
  };

  const loadTopics = async () => {
    try {
      const response = await topicsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setTopics(data);
      }
    } catch (_err) {
      console.error('Error loading topics:', _err);
    }
  };

  const parseDuration = (duration) => {
    if (!duration) return { hours: 0, minutes: 0 };

    const isoMatch = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (isoMatch) {
      return {
        hours: parseInt(isoMatch[1] || 0),
        minutes: parseInt(isoMatch[2] || 0),
      };
    }

    const timeMatch = duration.match(/(\d+):(\d+):(\d+)/);
    if (timeMatch) {
      return {
        hours: parseInt(timeMatch[1]),
        minutes: parseInt(timeMatch[2]),
      };
    }

    return { hours: 0, minutes: 0 };
  };

  const formatDuration = (parts) => {
    const { hours, minutes } = parts;
    if (hours === 0 && minutes === 0) return '';
    let duration = 'PT';
    if (hours > 0) duration += `${hours}H`;
    if (minutes > 0) duration += `${minutes}M`;
    return duration;
  };

  const handleDurationChange = (field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    const newParts = { ...durationParts, [field]: numValue };
    setDurationParts(newParts);

    const totalMinutes = newParts.hours * 60 + newParts.minutes;
    if (totalMinutes >= 45 || totalMinutes === 0) {
      setFormData({ ...formData, duration: formatDuration(newParts) });
    }
  };

  const displayDuration = (duration) => {
    const parts = parseDuration(duration);
    const result = [];
    if (parts.hours > 0) {
      result.push(`${parts.hours} ${parts.hours === 1 ? 'година' : parts.hours < 5 ? 'години' : 'годин'}`);
    }
    if (parts.minutes > 0) {
      result.push(`${parts.minutes} ${parts.minutes === 1 ? 'хвилина' : parts.minutes < 5 ? 'хвилини' : 'хвилин'}`);
    }
    return result.length > 0 ? result.join(' ') : 'Не вказано';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    const totalMinutes = durationParts.hours * 60 + durationParts.minutes;
    if (totalMinutes < 45) {
      setError('Тривалість уроку має бути не менше 45 хвилин');
      return;
    }

    try {
      const response = await lessonsAPI.create(formData);
      if (response.ok) {
        setFormData({ lessonName: '', topicName: '', description: '', duration: '' });
        setDurationParts({ hours: 0, minutes: 0 });
        setShowCreateForm(false);
        loadLessons();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення уроку');
      }
    } catch {
      setError('Помилка створення уроку');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');

    const totalMinutes = durationParts.hours * 60 + durationParts.minutes;
    if (totalMinutes < 45) {
      setError('Тривалість уроку має бути не менше 45 хвилин');
      return;
    }

    try {
      const { lessonName: _lessonName, ...updateData } = formData;
      const response = await lessonsAPI.update(editingLesson.name, updateData);
      if (response.ok) {
        setEditingLesson(null);
        setFormData({ lessonName: '', topicName: '', description: '', duration: '' });
        setDurationParts({ hours: 0, minutes: 0 });
        loadLessons();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка оновлення уроку');
      }
    } catch {
      setError('Помилка оновлення уроку');
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Уроки</h2>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingLesson(null);
            setFormData({ lessonName: '', topicName: '', description: '', duration: '' });
            setDurationParts({ hours: 0, minutes: 0 });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showCreateForm ? 'Скасувати' : 'Додати урок'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {(showCreateForm || editingLesson) && (
        <form
          onSubmit={editingLesson ? handleUpdate : handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-4"
        >
          <h3 className="text-lg font-semibold">
            {editingLesson ? 'Редагувати урок' : 'Створити урок'}
          </h3>

          {!editingLesson && (
            <input
              type="text"
              placeholder="Назва уроку"
              value={formData.lessonName}
              onChange={(e) => setFormData({ ...formData, lessonName: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              maxLength={255}
            />
          )}

          <select
            value={formData.topicName}
            onChange={(e) => setFormData({ ...formData, topicName: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Оберіть тему</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.name}>
                {topic.name}
              </option>
            ))}
          </select>

          <textarea
            placeholder="Опис уроку"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            rows={3}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Тривалість уроку (мінімум 45 хвилин)</label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="hours" className="block text-xs text-gray-600 mb-1">Години</label>
                <input
                  type="number"
                  id="hours"
                  min="0"
                  value={durationParts.hours}
                  onChange={(e) => handleDurationChange('hours', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="minutes" className="block text-xs text-gray-600 mb-1">Хвилини</label>
                <input
                  type="number"
                  id="minutes"
                  min="0"
                  max="59"
                  value={durationParts.minutes}
                  onChange={(e) => handleDurationChange('minutes', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            {formData.duration && (
              <p className="text-xs text-gray-500 mt-2">ISO формат: {formData.duration}</p>
            )}
          </div>

          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              {editingLesson ? 'Оновити' : 'Створити'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingLesson(null);
                setShowCreateForm(false);
                setFormData({ lessonName: '', topicName: '', description: '', duration: '' });
                setDurationParts({ hours: 0, minutes: 0 });
                setError('');
              }}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Назва</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Тема</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Тривалість</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {lessons.map((lesson) => (
              <tr key={lesson.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{lesson.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{lesson.topic?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{displayDuration(lesson.duration)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button
                    onClick={() => {
                      setEditingLesson(lesson);
                      setFormData({
                        lessonName: lesson.name,
                        topicName: lesson.topic?.name || '',
                        description: lesson.description,
                        duration: lesson.duration,
                      });
                      setDurationParts(parseDuration(lesson.duration));
                      setShowCreateForm(false);
                      setError('');
                    }}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Редагувати
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TeacherPage;

