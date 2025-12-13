import { useState, useEffect } from 'react';
import { schedulesAPI, groupsAPI, homeworksAPI } from '../../utils/api';
import Modal from '../Modal';
import HomeworkDetailsModal from './HomeworkDetailsModal';
import LessonDetailsModal from './LessonDetailsModal';
import TeacherDetailsModal from './TeacherDetailsModal';
import StudentDetailsModal from './StudentDetailsModal';

function GroupDetailsModal({ groupId, onClose }) {
  const [activeTab, setActiveTab] = useState('schedule');
  const [schedule, setSchedule] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [homeworks, setHomeworks] = useState([]);
  const [rating, setRating] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    loadGroupData();
  }, [groupId, activeTab]);

  const loadGroupData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'schedule') {
        await loadSchedule();
      } else if (activeTab === 'teachers') {
        await loadTeachers();
      } else if (activeTab === 'homeworks') {
        await loadHomeworks();
      } else if (activeTab === 'rating') {
        await loadRating();
      }
    } catch (error) {
      console.error('Error loading group data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSchedule = async () => {
    const response = await schedulesAPI.getByGroup(groupId);
    if (response.ok) {
      const data = await response.json();
      setSchedule(data);
    }
  };

  const loadTeachers = async () => {
    const response = await groupsAPI.getTeachers(groupId);
    if (response.ok) {
      const data = await response.json();
      setTeachers(data);
    }
  };

  const loadHomeworks = async () => {
    const response = await homeworksAPI.getByGroup(groupId);
    if (response.ok) {
      const data = await response.json();
      setHomeworks(data);
    }
  };

  const loadRating = async () => {
    const response = await groupsAPI.getRating(groupId);
    if (response.ok) {
      const data = await response.json();
      setRating(data);
    }
  };

  const tabs = [
    { id: 'schedule', label: 'Розклад', icon: '📅' },
    { id: 'homeworks', label: 'Домашні завдання', icon: '📝' },
    { id: 'teachers', label: 'Викладачі', icon: '👨‍🏫' },
    { id: 'rating', label: 'Рейтинг', icon: '🏆' },
  ];

  return (
    <Modal isOpen={true} onClose={onClose} title={`Група #${groupId}`}>
      <div className="max-h-[80vh] overflow-y-auto">

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-4 border-b-2 font-medium text-sm transition ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {loading ? (
          <div className="text-center py-8">Завантаження...</div>
        ) : (
          <>
            {activeTab === 'schedule' && (
              <div className="space-y-3">
                {schedule.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Розклад відсутній</p>
                ) : (
                  schedule.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg mb-1">{item.lesson.name}</h4>
                          <p className="text-sm text-gray-600 mb-2">{item.lesson.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {new Date(item.dateTime).toLocaleDateString('uk-UA')} {new Date(item.dateTime).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div>
                              Викладач: {item.teacher.firstName} {item.teacher.lastName}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => setSelectedLesson(item.lesson.name)}
                            className="text-blue-600 hover:text-blue-800 text-sm underline"
                          >
                            Про урок
                          </button>
                          <button
                            onClick={() => setSelectedTeacher(item.teacher.id)}
                            className="text-blue-600 hover:text-blue-800 text-sm underline"
                          >
                            Про викладача
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'homeworks' && (
              <div className="space-y-3">
                {homeworks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Домашні завдання відсутні</p>
                ) : (
                  homeworks.map((homework) => (
                    <div
                      key={homework.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => setSelectedHomework(homework.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg mb-1">{homework.name}</h4>
                          <p className="text-sm text-gray-500">
                            Дедлайн: {new Date(homework.deadline).toLocaleDateString('uk-UA')}
                          </p>
                        </div>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                          Відкрити
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'teachers' && (
              <div className="space-y-3">
                {teachers.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Викладачі відсутні</p>
                ) : (
                  teachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => setSelectedTeacher(teacher.id)}
                    >
                      <p className="font-semibold text-lg">
                        {teacher.firstName} {teacher.lastName}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'rating' && (
              <div className="space-y-3">
                {rating.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Рейтинг відсутній</p>
                ) : (
                  rating.map((item, index) => (
                    <div
                      key={item.student.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => setSelectedStudent(item.student.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                          <div>
                            <p className="font-semibold text-lg">
                              {item.student.firstName} {item.student.lastName}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">
                            {item.averageGrade.toFixed(1)}
                          </p>
                          <p className="text-xs text-gray-500">середній бал</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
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

      {selectedLesson && (
        <LessonDetailsModal
          lessonName={selectedLesson}
          onClose={() => setSelectedLesson(null)}
        />
      )}
      {selectedTeacher && (
        <TeacherDetailsModal
          teacherId={selectedTeacher}
          onClose={() => setSelectedTeacher(null)}
        />
      )}
      {selectedHomework && (
        <HomeworkDetailsModal
          homeworkId={selectedHomework}
          onClose={() => setSelectedHomework(null)}
        />
      )}
      {selectedStudent && (
        <StudentDetailsModal
          studentId={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </Modal>
  );
}

export default GroupDetailsModal;

