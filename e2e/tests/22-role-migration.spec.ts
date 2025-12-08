/**
 * Group 22: Role Migration Tests (Member/Agent)
 * Tests the new member/agent role system and agent-specific fields
 */

import { test, expect } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://127.0.0.1:3001/api';

function generateTestEmail(): string {
  return `test_${Date.now()}_${Math.random().toString(36).substring(7)}@test.com`;
}

test.describe('Group 22: Role Migration - Member/Agent', () => {
  
  test('TC-ROLE-001: Register new member (was citizen)', async ({ request }) => {
    const testEmail = generateTestEmail();

    const response = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'John Member',
        email: testEmail,
        password: 'TestPass123',
        role: 'member',
      },
    });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(201);

    const data = await response.json();
    expect(data).toHaveProperty('token');
    expect(data).toHaveProperty('user');
    expect(data.user.role).toBe('member');
    expect(data.user.email).toBe(testEmail);

    console.log('✅ Member registration works');
  });

  test('TC-ROLE-002: Register new agent without fields', async ({ request }) => {
    const testEmail = generateTestEmail();

    const response = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'Jane Agent',
        email: testEmail,
        password: 'TestPass123',
        role: 'agent',
      },
    });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(201);

    const data = await response.json();
    expect(data).toHaveProperty('token');
    expect(data).toHaveProperty('user');
    expect(data.user.role).toBe('agent');
    expect(data.user.email).toBe(testEmail);

    console.log('✅ Agent registration without fields works');
  });

  test('TC-ROLE-003: Register new agent with all fields', async ({ request }) => {
    const testEmail = generateTestEmail();

    const response = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'Mike RealEstate',
        email: testEmail,
        password: 'TestPass123',
        role: 'agent',
        licenseNumber: 'CA-DRE-12345678',
        licenseState: 'CA',
        brokerage: 'Test Realty Inc',
        yearsExperience: 5,
        specializations: ['Residential', 'Commercial'],
      },
    });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(201);

    const data = await response.json();
    expect(data).toHaveProperty('token');
    expect(data.user.role).toBe('agent');
    
    // Store token for next test
    const token = data.token;

    // Verify agent fields are saved by fetching profile
    const profileResponse = await request.get(`${API_URL}/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    expect(profileResponse.ok()).toBeTruthy();
    const profile = await profileResponse.json();
    
    expect(profile.licenseNumber).toBe('CA-DRE-12345678');
    expect(profile.licenseState).toBe('CA');
    expect(profile.brokerage).toBe('Test Realty Inc');
    expect(profile.yearsExperience).toBe(5);
    expect(profile.specializations).toEqual(['Residential', 'Commercial']);

    console.log('✅ Agent registration with all fields works');
  });

  test('TC-ROLE-004: Old roles (citizen/official) should be rejected', async ({ request }) => {
    const testEmail = generateTestEmail();

    const response = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'Old Role User',
        email: testEmail,
        password: 'TestPass123',
        role: 'citizen', // Old role
      },
    });

    expect(response.ok()).toBeFalsy();
    expect(response.status()).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();

    console.log('✅ Old role "citizen" is rejected');
  });

  test('TC-ROLE-005: Verify seeded agent data', async ({ request }) => {
    // Login as Sarah (agent from seed data)
    const loginResponse = await request.post(`${API_URL}/auth/login`, {
      data: {
        email: 'sarah.johnson@realestate.com',
        password: 'password123',
      },
    });

    expect(loginResponse.ok()).toBeTruthy();
    const loginData = await loginResponse.json();
    const token = loginData.token;

    expect(loginData.user.role).toBe('agent');

    // Fetch profile to check agent fields
    const profileResponse = await request.get(`${API_URL}/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    expect(profileResponse.ok()).toBeTruthy();
    const profile = await profileResponse.json();

    expect(profile.role).toBe('agent');
    expect(profile.licenseNumber).toBe('CA-DRE-01234567');
    expect(profile.licenseState).toBe('CA');
    expect(profile.brokerage).toBe('Keller Williams Realty');
    expect(profile.yearsExperience).toBe(8);
    expect(profile.specializations).toEqual(['Residential', 'Luxury', 'First-Time Buyers']);

    console.log('✅ Seeded agent data is correct');
  });

  test('TC-ROLE-006: Update agent profile fields', async ({ request }) => {
    // First create an agent
    const testEmail = generateTestEmail();
    const registerResponse = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'Update Test Agent',
        email: testEmail,
        password: 'TestPass123',
        role: 'agent',
      },
    });

    const registerData = await registerResponse.json();
    const token = registerData.token;

    // Update agent fields
    const updateResponse = await request.put(`${API_URL}/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      data: {
        licenseNumber: 'TX-RE-87654321',
        licenseState: 'TX',
        brokerage: 'Updated Realty',
        yearsExperience: 10,
        specializations: ['Luxury', 'Investment'],
      },
    });

    expect(updateResponse.ok()).toBeTruthy();
    const updatedProfile = await updateResponse.json();

    expect(updatedProfile.licenseNumber).toBe('TX-RE-87654321');
    expect(updatedProfile.licenseState).toBe('TX');
    expect(updatedProfile.brokerage).toBe('Updated Realty');
    expect(updatedProfile.yearsExperience).toBe(10);
    expect(updatedProfile.specializations).toEqual(['Luxury', 'Investment']);

    console.log('✅ Agent profile update works');
  });

  test('TC-ROLE-007: Member should not have agent fields', async ({ request }) => {
    const testEmail = generateTestEmail();

    const response = await request.post(`${API_URL}/auth/register`, {
      data: {
        name: 'Regular Member',
        email: testEmail,
        password: 'TestPass123',
        role: 'member',
      },
    });

    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    const token = data.token;

    // Fetch profile
    const profileResponse = await request.get(`${API_URL}/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const profile = await profileResponse.json();
    
    expect(profile.role).toBe('member');
    expect(profile.licenseNumber).toBeNull();
    expect(profile.licenseState).toBeNull();
    expect(profile.brokerage).toBeNull();
    expect(profile.yearsExperience).toBeNull();

    console.log('✅ Member profile has no agent fields');
  });

  test('TC-ROLE-008: Login as seeded member (was citizen)', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: {
        email: 'priya@example.com',
        password: 'password123',
      },
    });

    expect(response.ok()).toBeTruthy();
    const data = await response.json();

    expect(data.user.role).toBe('member');
    expect(data.user.email).toBe('priya@example.com');

    console.log('✅ Seeded member (was citizen) login works');
  });
});
