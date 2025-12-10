// src/db/WithdrawSessionInterface.js
const BASE_URL = 'http://localhost:8080/api';
const RESTAURANT_ID = 'rest-001';

async function getWithdrawStatus() {
  try {
    const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/status`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const statusData = await response.json();
    
    // If there's a pending request, get the full details
    if (statusData.status === 'pending') {
      const detailResponse = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}`);
      if (detailResponse.ok) {
        const withdrawData = await detailResponse.json();
        return {
          status: withdrawData.withdrawStatus,
          requestedAt: withdrawData.requestedAt,
          decisionAt: withdrawData.decisionAt,
          reason: withdrawData.denyReason,
          description: withdrawData.withdrawDescription
        };
      }
    }
    
    return {
      status: statusData.status,
      requestedAt: null,
      decisionAt: null,
      reason: null,
      description: null
    };
  } catch (error) {
    console.error('Error fetching withdraw status:', error);
    throw error;
  }
}

async function requestWithdraw(description = '') {
  try {
    const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const withdrawRequest = await response.json();
    return {
      status: withdrawRequest.withdrawStatus,
      requestedAt: withdrawRequest.requestedAt,
      decisionAt: withdrawRequest.decisionAt,
      reason: withdrawRequest.denyReason,
      description: withdrawRequest.withdrawDescription
    };
  } catch (error) {
    console.error('Error requesting withdrawal:', error);
    throw error;
  }
}

async function cancelWithdrawRequest() {
  try {
    const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/request`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const cancelledRequest = await response.json();
    return {
      status: cancelledRequest.withdrawStatus,
      requestedAt: cancelledRequest.requestedAt,
      decisionAt: cancelledRequest.decisionAt,
      reason: cancelledRequest.denyReason,
      description: cancelledRequest.withdrawDescription
    };
  } catch (error) {
    console.error('Error canceling withdrawal request:', error);
    throw error;
  }
}

async function markApproved() {
  try {
    const response = await fetch(`${BASE_URL}/withdrawals/${RESTAURANT_ID}/approve`, {
      method: 'PUT'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const approvedRequest = await response.json();
    return {
      status: approvedRequest.withdrawStatus,
      requestedAt: approvedRequest.requestedAt,
      decisionAt: approvedRequest.decisionAt,
      reason: approvedRequest.denyReason,
      description: approvedRequest.withdrawDescription
    };
  } catch (error) {
    console.error('Error approving withdrawal:', error);
    throw error;
  }
}

async function markDenied(reason = 'Not specified') {
  try {
    const response = await fetch(`${BASE_URL}/withdrawals/${RESTAURANT_ID}/deny`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const deniedRequest = await response.json();
    return {
      status: deniedRequest.withdrawStatus,
      requestedAt: deniedRequest.requestedAt,
      decisionAt: deniedRequest.decisionAt,
      reason: deniedRequest.denyReason,
      description: deniedRequest.withdrawDescription
    };
  } catch (error) {
    console.error('Error denying withdrawal:', error);
    throw error;
  }
}

export default {
  getWithdrawStatus,
  requestWithdraw,
  cancelWithdrawRequest,
  markApproved,
  markDenied
};