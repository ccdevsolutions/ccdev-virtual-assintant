import React, { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format, subDays, startOfDay } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ConversationVolumeChart = ({ timeRange = '7d' }) => {
  const chartRef = useRef(null);

  // Generate sample data based on time range
  const generateData = () => {
    const days = timeRange === '30d' ? 30 : timeRange === '7d' ? 7 : 1;
    const labels = [];
    const conversationData = [];
    const userSessions = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = startOfDay(subDays(new Date(), i));
      labels.push(format(date, days > 7 ? 'MMM dd' : 'EEE'));
      
      // Generate realistic conversation patterns
      const baseConversations = Math.floor(Math.random() * 50) + 20;
      const weekendMultiplier = [0, 6].includes(date.getDay()) ? 0.7 : 1;
      conversationData.push(Math.floor(baseConversations * weekendMultiplier));
      
      // User sessions are typically 60-80% of conversations
      userSessions.push(Math.floor(conversationData[conversationData.length - 1] * (0.6 + Math.random() * 0.2)));
    }

    return { labels, conversationData, userSessions };
  };

  const { labels, conversationData, userSessions } = generateData();

  const data = {
    labels,
    datasets: [
      {
        label: 'Conversations',
        data: conversationData,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
      {
        label: 'User Sessions',
        data: userSessions,
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#059669',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#667eea',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: (context) => {
            return `${context[0].label}`;
          },
          label: (context) => {
            return `${context.dataset.label}: ${context.parsed.y} ${context.dataset.label.toLowerCase()}`;
          }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
          drawBorder: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280',
          callback: (value) => {
            return Math.floor(value);
          }
        }
      }
    },
    elements: {
      line: {
        borderWidth: 2
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return <Line ref={chartRef} data={data} options={options} />;
};

export default ConversationVolumeChart; 