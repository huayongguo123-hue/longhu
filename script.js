function getApiBaseUrl() {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }
  return '';
}

document.addEventListener('DOMContentLoaded', function() {
  setupScrollEffects();
  setupFormValidation();
  setupNavbarBackground();
  setupTitleAnimation();
});

function setupNavbarBackground() {
  const navbar = document.getElementById('mainNav');
  if (!navbar) return;
  
  const path = window.location.pathname;
  const isHomePage = path === '/' || path === '/index.html';
  
  if (isHomePage) {
    navbar.classList.add('transparent');
  }
}

function incrementVisits() {
  fetch(getApiBaseUrl() + '/api/visits', {
    method: 'POST'
  })
  .catch(error => {
    console.error('Failed to increment visits:', error);
  });
}

function setupScrollEffects() {
  const navbar = document.getElementById('mainNav');
  
  if (navbar) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
      } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
      }
    });
  }

  const navLinks = document.querySelectorAll('.nav-btn, .nav-dropdown-content a');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          const offsetTop = targetElement.offsetTop - 80;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      }
    });
  });
}

function setupFormValidation() {
  const form = document.getElementById('admissionForm');
  
  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      const formData = {
        studentName: document.getElementById('studentName').value,
        studentAge: document.getElementById('studentAge').value,
        grade: document.getElementById('grade').value,
        parentName: document.getElementById('parentName').value,
        parentPhone: document.getElementById('parentPhone').value,
        address: document.getElementById('address').value,
        remark: document.getElementById('remark').value
      };
      
      if (!validateForm(formData)) {
        return;
      }
      
      try {
        const response = await fetch(getApiBaseUrl() + '/api/admission', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
          alert('报名成功！我们会尽快与您联系。');
          form.reset();
        } else {
          alert('提交失败：' + result.message);
        }
      } catch (error) {
        console.error('提交失败:', error);
        alert('提交失败，请稍后重试');
      }
    });
  }
}

function validateForm(data) {
  if (!data.studentName.trim()) {
    alert('请输入学生姓名');
    return false;
  }
  
  if (!data.studentAge || parseInt(data.studentAge) <= 0 || parseInt(data.studentAge) > 18) {
    alert('请输入有效的年龄（1-18岁）');
    return false;
  }
  
  if (!data.grade) {
    alert('请选择申请年级');
    return false;
  }
  
  if (!data.parentName.trim()) {
    alert('请输入家长姓名');
    return false;
  }
  
  const phoneRegex = /^1[3-9]\d{9}$/;
  if (!phoneRegex.test(data.parentPhone)) {
    alert('请输入有效的手机号码');
    return false;
  }
  
  return true;
}

function setupTitleAnimation() {
  const titles = document.querySelectorAll('.section-title');
  const descs = document.querySelectorAll('.section-desc');
  
  setTimeout(() => {
    titles.forEach((title, index) => {
      setTimeout(() => {
        title.classList.add('visible');
      }, index * 200);
    });
    
    descs.forEach((desc, index) => {
      setTimeout(() => {
        desc.classList.add('visible');
      }, index * 200 + 100);
    });
  }, 300);
}

setTimeout(incrementVisits, 1000);