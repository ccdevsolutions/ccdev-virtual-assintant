import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BotPerformanceChart = ({ bots = [] }) => {
  // Generate sample performance data for bots
  const generateBotData = () => {
    const botNames = bots.length > 0 
      ? bots.slice(0, 6).map(bot => bot.name || 'Unnamed Bot')
      : ['Support Bot 4', 'Demo Widget', 'Test Bot', 'Sales Assistant', 'FAQ Bot', 'Help Desk'];

    const conversations = botNames.map(() => Math.floor(Math.random() * 300) + 50);
    const satisfaction = botNames.map(() => (Math.random() * 2 + 3.5).toFixed(1)); // 3.5-5.5 rating
    const responseTime = botNames.map(() => (Math.random() * 2 + 0.5).toFixed(1)); // 0.5-2.5 seconds

    return { botNames, conversations, satisfaction, responseTime };
  };

  const { botNames, conversations, satisfaction, responseTime } = generateBotData();

  const data = {
    labels: botNames,
    datasets: [
      {
        label: 'Conversations',
        data: conversations,
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: '#667eea',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
        yAxisID: 'y'
      },
      {
        label: 'Avg Response Time (s)',
        data: responseTime,
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
        borderColor: '#f59e0b',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
        yAxisID: 'y1'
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
            return context[0].label;
          },
          label: (context) => {
            const suffix = context.dataset.label.includes('Response Time') ? 's' : '';
            return `${context.dataset.label}: ${context.parsed.y}${suffix}`;
          },
          afterBody: (context) => {
            const botIndex = context[0].dataIndex;
            return [`Satisfaction: ${satisfaction[botIndex]}/5.0 ⭐`];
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
          color: '#6b7280',
          maxRotation: 45
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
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
        },
        title: {
          display: true,
          text: 'Conversations',
          color: '#667eea',
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        grid: {
          drawOnChartArea: false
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
            return value.toFixed(1) + 's';
          }
        },
        title: {
          display: true,
          text: 'Response Time (seconds)',
          color: '#f59e0b',
          font: {
            size: 12,
            weight: '500'
          }
        }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return <Bar data={data} options={options} />;
};

export default BotPerformanceChart; 