
import { fetch } from 'undici'; // Or native fetch if node 18+

const BASE_URL = 'http://localhost:3000';

async function verify() {
  console.log('🚀 Starting v1 Verification...');
  let failed = false;

  // 1. Home Page
  try {
    const res = await fetch(BASE_URL);
    if (res.status === 200) {
      const text = await res.text();
      if (text.includes('<title>NHL Contract Value Tracker</title>')) {
        console.log('✅ Home Page: OK');
      } else {
        console.error('❌ Home Page: Title mismatch');
        failed = true;
      }
    } else {
      console.error(`❌ Home Page: Status ${res.status}`);
      failed = true;
    }
  } catch (e) {
    console.error('❌ Home Page: Connection failed', e);
    failed = true;
  }

  // 2. Teams API
  try {
    const res = await fetch(`${BASE_URL}/api/teams`);
    if (res.status === 200) {
      const json: any = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        console.log(`✅ API Teams: OK (${json.data.length} teams)`);
      } else {
        console.error('❌ API Teams: Invalid response structure');
        failed = true;
      }
    } else {
      console.error(`❌ API Teams: Status ${res.status}`);
      failed = true;
    }
  } catch (e) {
    console.error('❌ API Teams: Failed', e);
    failed = true;
  }

  // 3. Players API
  try {
    const res = await fetch(`${BASE_URL}/api/players`);
    if (res.status === 200) {
      const json: any = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        console.log(`✅ API Players: OK (${json.data.length} players)`);
      } else {
        console.error('❌ API Players: Invalid response structure');
        failed = true;
      }
    } else {
      console.error(`❌ API Players: Status ${res.status}`);
      failed = true;
    }
  } catch (e) {
    console.error('❌ API Players: Failed', e);
    failed = true;
  }

  // 4. Dashboard Stats
  try {
    const res = await fetch(`${BASE_URL}/api/dashboard-stats`);
    if (res.status === 200) {
      const json: any = await res.json();
      if (json.success && json.data.total_players > 0) {
        console.log('✅ API Dashboard: OK');
      } else {
        console.error('❌ API Dashboard: Invalid data');
        failed = true;
      }
    } else {
      console.error(`❌ API Dashboard: Status ${res.status}`);
      failed = true;
    }
  } catch (e) {
    console.error('❌ API Dashboard: Failed', e);
    failed = true;
  }

  if (failed) {
    console.error('\n❌ Verification FAILED');
    process.exit(1);
  } else {
    console.log('\n✨ All checks passed!');
    process.exit(0);
  }
}

verify();
