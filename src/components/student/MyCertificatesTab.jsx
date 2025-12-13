import { useState, useEffect } from 'react';
import { certificatesAPI } from '../../utils/api';

function MyCertificatesTab() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      setLoading(true);
      const response = await certificatesAPI.getMyCertificates();
      if (response.ok) {
        const data = await response.json();
        setCertificates(data);
      } else {
        alert('Помилка завантаження сертифікатів');
      }
    } catch (error) {
      console.error('Error loading certificates:', error);
      alert('Помилка завантаження сертифікатів');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Завантаження сертифікатів...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Мої сертифікати</h2>

      {certificates.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🏆</div>
          <p className="text-gray-500 text-lg">Ви ще не отримали жодного сертифікату</p>
          <p className="text-gray-400 text-sm mt-2">Завершіть курс, щоб отримати сертифікат</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((certificate) => (
            <div
              key={certificate.number}
              className="border-2 border-yellow-400 rounded-lg p-6 bg-gradient-to-br from-yellow-50 to-orange-50 hover:shadow-xl transition-shadow"
            >
              <div className="text-center">
                <div className="text-4xl mb-3">🏆</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Сертифікат
                </h3>
                <p className="text-lg font-semibold text-orange-600 mb-4">
                  {certificate.courseName}
                </p>
                <div className="border-t border-yellow-300 pt-4 mt-4">
                  <p className="text-sm text-gray-600">
                    Номер сертифікату
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    #{certificate.number}
                  </p>
                  <p className="text-sm text-gray-600">
                    Дата видачі
                  </p>
                  <p className="text-lg font-medium text-gray-900">
                    {new Date(certificate.date).toLocaleDateString('uk-UA')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyCertificatesTab;

