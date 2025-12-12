import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, topicsAPI, coursesAPI, teachersAPI, groupsAPI, schedulesAPI, homeworksAPI, lessonsAPI } from '../utils/api';
import Modal from '../components/Modal';

function AdminPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('topics');

  useEffect(() => {
    const userData = storage.getUser();
    if (!userData || userData.role !== 'ADMIN') {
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
            <h1 className="text-2xl font-bold text-gray-900">Панель адміністратора</h1>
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
              { id: 'topics', label: 'Теми' },
              { id: 'courses', label: 'Курси' },
              { id: 'teachers', label: 'Викладачі' },
              { id: 'groups', label: 'Групи' },
              { id: 'schedules', label: 'Розклад' },
              { id: 'homeworks', label: 'Домашні завдання' },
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
        {activeTab === 'topics' && <TopicsSection />}
        {activeTab === 'courses' && <CoursesSection />}
        {activeTab === 'teachers' && <TeachersSection />}
        {activeTab === 'groups' && <GroupsSection />}
        {activeTab === 'schedules' && <SchedulesSection />}
        {activeTab === 'homeworks' && <HomeworksSection />}
      </main>
    </div>
  );
}

function TopicsSection() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTopic, setEditingTopic] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({ name: '' });
  const [error, setError] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await topicsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setTopics(data);
      }
    } catch (err) {
      console.error('Error loading topics:', err);
      setError('Помилка завантаження тем');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await topicsAPI.create(formData);
      if (response.ok) {
        setFormData({ name: '' });
        setShowCreateForm(false);
        loadTopics();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення теми');
      }
    } catch (err) {
      setError('Помилка створення теми');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await topicsAPI.update(editingTopic.id, formData);
      if (response.ok) {
        setEditingTopic(null);
        setFormData({ name: '' });
        loadTopics();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка оновлення теми');
      }
    } catch (err) {
      console.error('Error updating topic:', err);
      setError('Помилка оновлення теми');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Ви впевнені, що хочете видалити цю тему?')) return;
    try {
      const response = await topicsAPI.delete(id);
      if (response.ok || response.status === 204) {
        loadTopics();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка видалення теми');
      }
    } catch (err) {
      console.error('Error deleting topic:', err);
      setError('Помилка видалення теми');
    }
  };

  const handleViewDetails = async (topicId) => {
    try {
      const response = await topicsAPI.getById(topicId);
      if (response.ok) {
        const data = await response.json();
        setSelectedTopic(data);
        setShowDetailsModal(true);
      }
    } catch (err) {
      console.error('Error loading topic details:', err);
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Теми</h2>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingTopic(null);
            setFormData({ name: '' });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showCreateForm ? 'Скасувати' : 'Додати тему'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {(showCreateForm || editingTopic) && (
        <form
          onSubmit={editingTopic ? handleUpdate : handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-4"
        >
          <h3 className="text-lg font-semibold">
            {editingTopic ? 'Редагувати тему' : 'Створити тему'}
          </h3>
          <input
            type="text"
            placeholder="Назва теми"
            value={formData.name}
            onChange={(e) => setFormData({ name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            maxLength={255}
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              {editingTopic ? 'Оновити' : 'Створити'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTopic(null);
                setShowCreateForm(false);
                setFormData({ name: '' });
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Назва</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {topics.map((topic) => (
              <tr key={topic.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{topic.id}</td>
                <td
                  className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-900 cursor-pointer"
                  onClick={() => handleViewDetails(topic.id)}
                >
                  {topic.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                  <button
                    onClick={() => handleViewDetails(topic.id)}
                    className="text-green-600 hover:text-green-900"
                  >
                    Деталі
                  </button>
                  <button
                    onClick={() => {
                      setEditingTopic(topic);
                      setFormData({ name: topic.name });
                      setShowCreateForm(false);
                      setError('');
                    }}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Редагувати
                  </button>
                  <button
                    onClick={() => handleDelete(topic.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Видалити
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Деталі теми"
      >
        {selectedTopic && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">ID</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTopic.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Назва</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTopic.name}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function CoursesSection() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    level: 'ПОЧАТКОВИЙ',
    duration: '',
  });
  const [durationParts, setDurationParts] = useState({
    years: 0,
    months: 0,
    days: 0,
  });
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [availableTopics, setAvailableTopics] = useState([]);
  const [availableTeachers, setAvailableTeachers] = useState([]);

  // Parse PostgreSQL interval format to parts (e.g., "1 year 2 mons 3 days" -> {years: 1, months: 2, days: 3})
  const parseDuration = (duration) => {
    if (!duration) return { years: 0, months: 0, days: 0 };

    const result = { years: 0, months: 0, days: 0 };

    // Match years (e.g., "1 year" or "2 years")
    const yearMatch = duration.match(/(\d+)\s+years?/);
    if (yearMatch) result.years = parseInt(yearMatch[1]);

    // Match months (e.g., "2 mons")
    const monthMatch = duration.match(/(\d+)\s+mons?/);
    if (monthMatch) result.months = parseInt(monthMatch[1]);

    // Match days (e.g., "3 days" or "1 day")
    const dayMatch = duration.match(/(\d+)\s+days?/);
    if (dayMatch) result.days = parseInt(dayMatch[1]);

    return result;
  };

  // Convert duration parts to ISO 8601 format
  const formatDuration = (parts) => {
    const { years, months, days } = parts;
    if (years === 0 && months === 0 && days === 0) return '';
    let duration = 'P';
    if (years > 0) duration += `${years}Y`;
    if (months > 0) duration += `${months}M`;
    if (days > 0) duration += `${days}D`;
    return duration;
  };

  // Update duration parts and sync with formData
  const handleDurationChange = (field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    const newParts = { ...durationParts, [field]: numValue };
    setDurationParts(newParts);
    setFormData({ ...formData, duration: formatDuration(newParts) });
  };

  // Display duration in readable format (e.g., "3 місяці 10 днів")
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

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await coursesAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (err) {
      console.error('Error loading courses:', err);
      setError('Помилка завантаження курсів');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await coursesAPI.create(formData);
      if (response.ok) {
        setFormData({ name: '', description: '', level: 'ПОЧАТКОВИЙ', duration: '' });
        setDurationParts({ years: 0, months: 0, days: 0 });
        setShowCreateForm(false);
        loadCourses();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення курсу');
      }
    } catch (err) {
      console.error('Error creating course:', err);
      setError('Помилка створення курсу');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { name, ...updateData } = formData;
      const response = await coursesAPI.update(editingCourse.name, updateData);
      if (response.ok) {
        setEditingCourse(null);
        setFormData({ name: '', description: '', level: 'ПОЧАТКОВИЙ', duration: '' });
        setDurationParts({ years: 0, months: 0, days: 0 });
        loadCourses();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка оновлення курсу');
      }
    } catch (err) {
      console.error('Error updating course:', err);
      setError('Помилка оновлення курсу');
    }
  };

  const handleDelete = async (courseName) => {
    if (!confirm('Ви впевнені, що хочете видалити цей курс?')) return;
    try {
      const response = await coursesAPI.delete(courseName);
      if (response.ok || response.status === 204) {
        loadCourses();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка видалення курсу');
      }
    } catch (err) {
      console.error('Error deleting course:', err);
      setError('Помилка видалення курсу');
    }
  };

  const handleViewDetails = async (courseName) => {
    try {
      const response = await coursesAPI.getByName(courseName);
      if (response.ok) {
        const data = await response.json();
        setSelectedCourse(data);
        setShowDetailsModal(true);

        const topicsResponse = await topicsAPI.getNotRelatedToCourse(data.id);
        if (topicsResponse.ok) {
          const topicsData = await topicsResponse.json();
          setAvailableTopics(topicsData);
        }

        const teachersResponse = await teachersAPI.getNotRelatedToCourse(data.id);
        if (teachersResponse.ok) {
          const teachersData = await teachersResponse.json();
          setAvailableTeachers(teachersData);
        }
      }
    } catch (err) {
      console.error('Error loading course details:', err);
    }
  };

  const handleAddTopic = async (topicName) => {
    try {
      const response = await coursesAPI.addTopic(selectedCourse.name, topicName);
      if (response.ok) {
        handleViewDetails(selectedCourse.name);
      }
    } catch (err) {
      console.error('Error adding topic:', err);
    }
  };

  const handleRemoveTopic = async (topicName) => {
    try {
      const response = await coursesAPI.removeTopic(selectedCourse.name, topicName);
      if (response.ok) {
        handleViewDetails(selectedCourse.name);
      }
    } catch (err) {
      console.error('Error removing topic:', err);
    }
  };

  const handleAddTeacher = async (teacherId) => {
    try {
      const response = await coursesAPI.addTeacher(selectedCourse.name, teacherId);
      if (response.ok) {
        handleViewDetails(selectedCourse.name);
      }
    } catch (err) {
      console.error('Error adding teacher:', err);
    }
  };

  const handleRemoveTeacher = async (teacherId) => {
    try {
      const response = await coursesAPI.removeTeacher(selectedCourse.name, teacherId);
      if (response.ok) {
        handleViewDetails(selectedCourse.name);
      }
    } catch (err) {
      console.error('Error removing teacher:', err);
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Курси</h2>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingCourse(null);
            setFormData({ name: '', description: '', level: 'ПОЧАТКОВИЙ', duration: '' });
            setDurationParts({ years: 0, months: 0, days: 0 });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showCreateForm ? 'Скасувати' : 'Додати курс'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {(showCreateForm || editingCourse) && (
        <form
          onSubmit={editingCourse ? handleUpdate : handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-4"
        >
          <h3 className="text-lg font-semibold">
            {editingCourse ? 'Редагувати курс' : 'Створити курс'}
          </h3>
          {!editingCourse && (
            <input
              type="text"
              placeholder="Назва курсу"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              maxLength={255}
            />
          )}
          <textarea
            placeholder="Опис курсу"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            rows={3}
          />
          <select
            value={formData.level}
            onChange={(e) => setFormData({ ...formData, level: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="ПОЧАТКОВИЙ">Початковий</option>
            <option value="ПРОСУНУТИЙ">Просунутий</option>
            <option value="ПРОФЕСІЙНИЙ">Професійний</option>
          </select>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Тривалість курсу</label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="years" className="block text-xs text-gray-600 mb-1">Роки</label>
                <input
                  type="number"
                  id="years"
                  min="0"
                  value={durationParts.years}
                  onChange={(e) => handleDurationChange('years', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="months" className="block text-xs text-gray-600 mb-1">Місяці</label>
                <input
                  type="number"
                  id="months"
                  min="0"
                  max="11"
                  value={durationParts.months}
                  onChange={(e) => handleDurationChange('months', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="days" className="block text-xs text-gray-600 mb-1">Дні</label>
                <input
                  type="number"
                  id="days"
                  min="0"
                  max="30"
                  value={durationParts.days}
                  onChange={(e) => handleDurationChange('days', e.target.value)}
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
              {editingCourse ? 'Оновити' : 'Створити'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setShowCreateForm(false);
                setFormData({ name: '', description: '', level: 'ПОЧАТКОВИЙ', duration: '' });
                setDurationParts({ years: 0, months: 0, days: 0 });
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Назва</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Рівень</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Тривалість</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {courses.map((course) => (
              <tr key={course.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{course.id}</td>
                <td
                  className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-900 cursor-pointer"
                  onClick={() => handleViewDetails(course.name)}
                >
                  {course.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{course.level}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{displayDuration(course.duration)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                  <button
                    onClick={() => handleViewDetails(course.name)}
                    className="text-green-600 hover:text-green-900"
                  >
                    Деталі
                  </button>
                  <button
                    onClick={() => {
                      setEditingCourse(course);
                      setFormData({
                        name: course.name,
                        description: course.description,
                        level: course.level,
                        duration: course.duration,
                      });
                      setDurationParts(parseDuration(course.duration));
                      setShowCreateForm(false);
                      setError('');
                    }}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Редагувати
                  </button>
                  <button
                    onClick={() => handleDelete(course.name)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Видалити
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedCourse(null);
        }}
        title="Деталі курсу"
      >
        {selectedCourse && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">ID</label>
                <p className="mt-1 text-sm text-gray-900">{selectedCourse.id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Назва</label>
                <p className="mt-1 text-sm text-gray-900">{selectedCourse.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Рівень</label>
                <p className="mt-1 text-sm text-gray-900">{selectedCourse.level}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Тривалість</label>
                <p className="mt-1 text-sm text-gray-900">{displayDuration(selectedCourse.duration)}</p>
                <p className="mt-1 text-xs text-gray-500">ISO формат: {selectedCourse.duration}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Опис</label>
              <p className="mt-1 text-sm text-gray-900">{selectedCourse.description}</p>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-md font-semibold">Теми курсу</h4>
              </div>

              {selectedCourse.topics && selectedCourse.topics.length > 0 ? (
                <div className="space-y-2">
                  {selectedCourse.topics.map((topic) => (
                    <div key={topic.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span className="text-sm">{topic.name}</span>
                      <button
                        onClick={() => handleRemoveTopic(topic.name)}
                        className="text-red-600 hover:text-red-900 text-sm"
                      >
                        Видалити
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Немає тем</p>
              )}

              {availableTopics.length > 0 && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Додати тему</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddTopic(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">-- Оберіть тему --</option>
                    {availableTopics.map((topic) => (
                      <option key={topic.id} value={topic.name}>
                        {topic.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-md font-semibold">Викладачі курсу</h4>
              </div>

              {selectedCourse.teachers && selectedCourse.teachers.length > 0 ? (
                <div className="space-y-2">
                  {selectedCourse.teachers.map((teacher) => (
                    <div key={teacher.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span className="text-sm">{teacher.firstName} {teacher.lastName} ({teacher.email})</span>
                      <button
                        onClick={() => handleRemoveTeacher(teacher.id)}
                        className="text-red-600 hover:text-red-900 text-sm"
                      >
                        Видалити
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Немає викладачів</p>
              )}

              {availableTeachers.length > 0 && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Додати викладача</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddTeacher(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">-- Оберіть викладача --</option>
                    {availableTeachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function TeachersSection() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      const response = await teachersAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setTeachers(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (teacherId) => {
    try {
      const response = await teachersAPI.getById(teacherId);
      if (response.ok) {
        const data = await response.json();
        setSelectedTeacher(data);
        setShowDetailsModal(true);
      }
    } catch (err) {
      console.error('Error loading teacher details:', err);
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Викладачі</h2>
      <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ім'я</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Прізвище</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата народження</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {teachers.map((teacher) => (
              <tr key={teacher.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.firstName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.lastName}</td>
                <td
                  className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-900 cursor-pointer"
                  onClick={() => handleViewDetails(teacher.id)}
                >
                  {teacher.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.birthday}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button
                    onClick={() => handleViewDetails(teacher.id)}
                    className="text-green-600 hover:text-green-900"
                  >
                    Деталі
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTeacher(null);
        }}
        title="Деталі викладача"
      >
        {selectedTeacher && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">ID</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Ім'я</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.firstName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Прізвище</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.lastName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Дата народження</label>
                <p className="mt-1 text-sm text-gray-900">{selectedTeacher.birthday}</p>
              </div>
            </div>

            {selectedTeacher.topics && selectedTeacher.topics.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="text-md font-semibold mb-3">Теми викладача</h4>
                <div className="space-y-2">
                  {selectedTeacher.topics.map((topic, index) => (
                    <div key={index} className="bg-gray-50 p-2 rounded">
                      <span className="text-sm">{topic.name}</span>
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

function GroupsSection() {
  const [groups, setGroups] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    courseName: '',
    startDate: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadGroups();
    loadCourses();
  }, []);

  const loadGroups = async () => {
    try {
      const response = await groupsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (err) {
      console.error('Error loading groups:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      const response = await coursesAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (err) {
      console.error('Error loading courses:', err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await groupsAPI.create(formData);
      if (response.ok) {
        setFormData({ courseName: '', startDate: '' });
        setShowCreateForm(false);
        loadGroups();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення групи');
      }
    } catch (err) {
      console.error('Error creating group:', err);
      setError('Помилка створення групи');
    }
  };

  const handleFinish = async (groupId) => {
    if (!confirm('Ви впевнені, що хочете завершити цю групу?')) return;
    try {
      const response = await groupsAPI.finish(groupId);
      if (response.ok) {
        loadGroups();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Групи</h2>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setFormData({ courseName: '', startDate: '' });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showCreateForm ? 'Скасувати' : 'Створити групу'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-4"
        >
          <h3 className="text-lg font-semibold">Створити групу</h3>
          <select
            value={formData.courseName}
            onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Оберіть курс --</option>
            {courses.map((course) => (
              <option key={course.id} value={course.name}>
                {course.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            min={new Date().toISOString().split('T')[0]}
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              Створити
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setFormData({ courseName: '', startDate: '' });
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Курс</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата початку</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Статус</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {groups.map((group) => (
              <tr key={group.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.course.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.startDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      group.isFinished ? 'bg-gray-200 text-gray-800' : 'bg-green-200 text-green-800'
                    }`}
                  >
                    {group.isFinished ? 'Завершена' : 'Активна'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  {!group.isFinished && (
                    <button
                      onClick={() => handleFinish(group.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Завершити
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SchedulesSection() {
  const [schedules, setSchedules] = useState([]);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    groupId: '',
    teacherId: '',
    lessonId: '',
    scheduleDate: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadSchedules();
    loadGroups();
    loadTeachers();
    loadLessons();
  }, []);

  const loadSchedules = async () => {
    try {
      const response = await schedulesAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setSchedules(data);
      }
    } catch (err) {
      console.error('Error loading schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      const response = await groupsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (err) {
      console.error('Error loading groups:', err);
    }
  };

  const loadTeachers = async () => {
    try {
      const response = await teachersAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setTeachers(data);
      }
    } catch (err) {
      console.error('Error loading teachers:', err);
    }
  };

  const loadLessons = async () => {
    try {
      const response = await lessonsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      }
    } catch (err) {
      console.error('Error loading lessons:', err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await schedulesAPI.create(formData);
      if (response.ok) {
        setFormData({ groupId: '', teacherId: '', lessonId: '', scheduleDate: '' });
        setShowCreateForm(false);
        loadSchedules();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Помилка створення заняття');
      }
    } catch (err) {
      console.error('Error creating schedule:', err);
      setError('Помилка створення заняття');
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Розклад</h2>
        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setFormData({ groupId: '', teacherId: '', lessonId: '', scheduleDate: '' });
            setError('');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showCreateForm ? 'Скасувати' : 'Додати заняття'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-4"
        >
          <h3 className="text-lg font-semibold">Створити заняття</h3>

          <select
            value={formData.groupId}
            onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Оберіть групу --</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                Група #{group.id} - {group.course.name}
              </option>
            ))}
          </select>

          <select
            value={formData.teacherId}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Оберіть викладача --</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.firstName} {teacher.lastName}
              </option>
            ))}
          </select>

          <select
            value={formData.lessonId}
            onChange={(e) => setFormData({ ...formData, lessonId: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Оберіть урок --</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.name}
              </option>
            ))}
          </select>

          <input
            type="datetime-local"
            value={formData.scheduleDate}
            onChange={(e) => setFormData({ ...formData, scheduleDate: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            min={new Date().toISOString().slice(0, 16)}
          />

          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              Створити
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setFormData({ groupId: '', teacherId: '', lessonId: '', scheduleDate: '' });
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата та час</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Урок</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Викладач</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Група</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {schedules.map((schedule) => (
              <tr key={schedule.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.dateTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.lesson.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {schedule.teacher.firstName} {schedule.teacher.lastName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  Група #{schedule.group.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HomeworksSection() {
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [groups, setGroups] = useState([]);
  const [homeworks, setHomeworks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const response = await groupsAPI.getAll();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadHomeworks = async (groupId) => {
    setLoading(true);
    try {
      const response = await homeworksAPI.getByGroup(groupId);
      if (response.ok) {
        const data = await response.json();
        setHomeworks(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (homeworkId) => {
    if (!confirm('Ви впевнені, що хочете видалити це домашнє завдання?')) return;
    try {
      const response = await homeworksAPI.delete(homeworkId);
      if (response.ok || response.status === 204) {
        loadHomeworks(selectedGroupId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Домашні завдання</h2>

      <div className="bg-white p-4 rounded-lg shadow">
        <label className="block text-sm font-medium text-gray-700 mb-2">Оберіть групу:</label>
        <select
          value={selectedGroupId}
          onChange={(e) => {
            setSelectedGroupId(e.target.value);
            if (e.target.value) {
              loadHomeworks(e.target.value);
            } else {
              setHomeworks([]);
            }
          }}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Оберіть групу --</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              Група #{group.id} - {group.course.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <div>Завантаження...</div>}

      {!loading && selectedGroupId && homeworks.length > 0 && (
        <div className="bg-white shadow overflow-hidden rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Назва</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дедлайн</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Дії</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {homeworks.map((homework) => (
                <tr key={homework.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{homework.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{homework.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{homework.deadline}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button
                      onClick={() => handleDelete(homework.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Видалити
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && selectedGroupId && homeworks.length === 0 && (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          Немає домашніх завдань для цієї групи
        </div>
      )}
    </div>
  );
}

export default AdminPage;

