// Simple fetch test to bypass axios
const testDirectFetch = async () => {
  const testData = {
    username: 'directtest',
    email: 'direct@test.com',
    password: 'testpass123'
  };

  try {
    console.log('🧪 Testing direct fetch...');
    
    const response = await fetch('http://localhost:8000/api/register/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    console.log('✅ Response status:', response.status);
    console.log('✅ Response headers:', [...response.headers.entries()]);
    
    const data = await response.json();
    console.log('✅ Response data:', data);
    
    return data;
  } catch (error) {
    console.error('❌ Direct fetch failed:', error);
    throw error;
  }
};

export default testDirectFetch;