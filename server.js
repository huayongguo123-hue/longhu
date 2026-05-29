const express = require('express');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const app = express();
const PORT = process.env.PORT || 3000;

const VISITS_FILE = path.join(__dirname, 'visits.txt');
const ADMISSIONS_FILE = path.join(__dirname, 'admissions.json');
const EXCEL_FILE = path.join(__dirname, 'public', 'admissions.xlsx');

function getVisits() {
  try {
    const data = fs.readFileSync(VISITS_FILE, 'utf8');
    return parseInt(data, 10) || 0;
  } catch (err) {
    return 0;
  }
}

function saveVisits(count) {
  fs.writeFileSync(VISITS_FILE, count.toString());
}

function getAdmissions() {
  try {
    const data = fs.readFileSync(ADMISSIONS_FILE, 'utf8');
    return JSON.parse(data) || [];
  } catch (err) {
    return [];
  }
}

function saveAdmissions(admissions) {
  fs.writeFileSync(ADMISSIONS_FILE, JSON.stringify(admissions, null, 2));
}

function generateExcel(admissions) {
  const headers = ['序号', '学生姓名', '年龄', '申请年级', '家长姓名', '家长电话', '家庭地址', '备注说明', '提交时间'];
  
  const gradeMap = {
    '1': '小学一年级',
    '2': '小学二年级',
    '3': '小学三年级',
    '4': '小学四年级',
    '5': '小学五年级',
    '6': '小学六年级',
    '7': '初中一年级',
    '8': '初中二年级',
    '9': '初中三年级'
  };
  
  const rows = admissions.map((item, index) => [
    index + 1,
    item.studentName,
    item.studentAge,
    gradeMap[item.grade] || item.grade,
    item.parentName,
    item.parentPhone,
    item.address || '-',
    item.remark || '-',
    item.submitTime
  ]);
  
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '报名信息');
  
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 12 },
    { wch: 6 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 30 },
    { wch: 30 },
    { wch: 20 }
  ];
  
  XLSX.writeFile(workbook, EXCEL_FILE);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/tupian', express.static(path.join(__dirname, 'public', 'images')));

app.get('/api/visits', (req, res) => {
  const count = getVisits();
  res.json({ visits: count });
});

app.post('/api/visits', (req, res) => {
  const count = getVisits() + 1;
  saveVisits(count);
  res.json({ visits: count });
});

app.post('/api/admission', (req, res) => {
  console.log('收到报名请求:', req.body);
  
  try {
    const { studentName, studentAge, grade, parentName, parentPhone, address, remark } = req.body;
    
    if (!studentName || !studentAge || !grade || !parentName || !parentPhone) {
      console.log('必填信息缺失');
      return res.status(400).json({ success: false, message: '请填写必填信息' });
    }
    
    const admission = {
      studentName,
      studentAge,
      grade,
      parentName,
      parentPhone,
      address,
      remark,
      submitTime: new Date().toLocaleString('zh-CN')
    };
    
    const admissions = getAdmissions();
    admissions.push(admission);
    saveAdmissions(admissions);
    generateExcel(admissions);
    
    console.log('报名成功');
    res.json({ success: true, message: '报名成功！' });
  } catch (error) {
    console.error('报名处理失败:', error);
    res.status(500).json({ success: false, message: '服务器内部错误: ' + error.message });
  }
});

app.get('/api/admissions', (req, res) => {
  const admissions = getAdmissions();
  res.json({ admissions });
});

app.get('/admin', (req, res) => {
  const count = getVisits();
  const admissions = getAdmissions();
  
  const gradeMap = {
    '1': '小学一年级',
    '2': '小学二年级',
    '3': '小学三年级',
    '4': '小学四年级',
    '5': '小学五年级',
    '6': '小学六年级',
    '7': '初中一年级',
    '8': '初中二年级',
    '9': '初中三年级'
  };
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>后台管理 - 龙湖学校</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 1200px; margin: 0 auto; padding: 40px; }
    .container { background: #f8f9fa; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    h1 { color: #2c3e50; margin-bottom: 30px; }
    .stats { display: flex; gap: 30px; margin-bottom: 30px; }
    .stat-item { background: white; padding: 20px; border-radius: 8px; min-width: 200px; }
    .stat-value { font-size: 36px; font-weight: bold; color: #3498db; }
    .stat-label { color: #666; margin-top: 5px; }
    .download-btn { display: inline-block; background: #3498db; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-size: 16px; margin-bottom: 20px; }
    .download-btn:hover { background: #2980b9; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #3498db; color: white; }
    tr:hover { background: #f8f9fa; }
    .empty { text-align: center; padding: 40px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <h1>龙湖学校官网 - 后台管理</h1>
    
    <div class="stats">
      <div class="stat-item">
        <div class="stat-value">${count}</div>
        <div class="stat-label">网站总访问量</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${admissions.length}</div>
        <div class="stat-label">报名人数</div>
      </div>
    </div>
    
    <a href="/admissions.xlsx" class="download-btn" download>下载报名信息 (Excel)</a>
    
    <table>
      <thead>
        <tr>
          <th>序号</th>
          <th>学生姓名</th>
          <th>年龄</th>
          <th>申请年级</th>
          <th>家长电话</th>
          <th>提交时间</th>
        </tr>
      </thead>
      <tbody>
        ${admissions.length > 0 ? admissions.map((item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${item.studentName}</td>
          <td>${item.studentAge}</td>
          <td>${gradeMap[item.grade] || item.grade}</td>
          <td>${item.parentPhone}</td>
          <td>${item.submitTime}</td>
        </tr>
        `).join('') : '<tr><td colspan="6" class="empty">暂无报名信息</td></tr>'}
      </tbody>
    </table>
  </div>
</body>
</html>`;
  
  res.send(html);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
