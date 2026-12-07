(function () {
  'use strict';
  var form = document.getElementById('report-form');
  var submitBtn = document.getElementById('submit-btn');

  var currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('civic_current_user'));
  } catch (e) {}

  function getSelectedPriority() {
    try {
      var saved = JSON.parse(sessionStorage.getItem('selected_category'));
      if (saved && saved.priority) return saved.priority;
    } catch (e) {}
    return 'Standard';
  }

  var accountLink = document.getElementById('account-link');
  if (accountLink && currentUser && currentUser.name) {
    accountLink.textContent = currentUser.name;
  }

  var fields = {
    'road-name': { required: true, msg: 'Road / Street name is required.' },
    'sector':    { required: true, msg: 'Sector / Area is required.' },
    'city':      { required: true, msg: 'City is required.' },
    'pin-code':  { required: true, msg: 'Pin code is required.', pattern: /^[1-9][0-9]{5}$/, patternMsg: 'Enter a valid 6-digit pin code (e.g., 122001).' },
    'pole-id':   { required: true, msg: 'Pole ID or nearest landmark is required.' }
  };

  function setError(id, message) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + '-error');
    if (!input || !err) return;
    if (message) {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
      err.textContent = message;
    } else {
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      err.textContent = '';
    }
  }

  function validateField(id) {
    var rule = fields[id];
    var input = document.getElementById(id);
    if (!rule || !input) return true;
    var value = input.value.trim();
    if (rule.required && value === '') { 
      setError(id, rule.msg); 
      return false; 
    }
    if (rule.pattern && !rule.pattern.test(value)) { 
      setError(id, rule.patternMsg); 
      return false; 
    }
    setError(id, '');
    return true;
  }

  Object.keys(fields).forEach(function (id) {
    var input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', function () { setError(id, ''); });
    }
  });

  var slider = document.getElementById('severity');
  var sevLabel = document.getElementById('severity-label');

  function updateSeverity() {
    var v = parseInt(slider.value, 10);
    var text, cls;
    if (v > 7) { 
      text = 'Severe Hazard (High Danger / Dark Area)'; 
      cls = 'sev-severe'; 
    } else if (v >= 4) { 
      text = 'Moderate (Dim / Flickering)'; 
      cls = 'sev-moderate'; 
    } else { 
      text = 'Minor (Daytime Burning / Low Risk)'; 
      cls = 'sev-low'; 
    }
    sevLabel.textContent = 'Severity: ' + v + '/10 (' + text + ')';
    sevLabel.className = 'severity-label ' + cls;
  }

  if (slider) {
    slider.addEventListener('input', updateSeverity);
    updateSeverity();
  }

  var photoInput = document.getElementById('photos');
  var preview = document.getElementById('photo-preview');

  if (photoInput) {
    photoInput.addEventListener('change', function () {
      preview.innerHTML = '';
      var file = photoInput.files[0];
      if (!file || file.type.indexOf('image/') !== 0) return;
      var reader = new FileReader();
      reader.onload = function (e) {
        var img = document.createElement('img');
        img.src = e.target.result;
        img.alt = 'Uploaded photo preview';
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  }

  var locateBtn = document.getElementById('locate-btn');
  var locateStatus = document.getElementById('locate-status');

  function fillLocation(data) {
    if (data.roadName) document.getElementById('road-name').value = data.roadName;
    if (data.sector) document.getElementById('sector').value = data.sector;
    if (data.city) document.getElementById('city').value = data.city;
    if (data.state) document.getElementById('state').value = data.state;
    if (data.pinCode) document.getElementById('pin-code').value = data.pinCode;
    ['road-name', 'sector', 'city', 'pin-code'].forEach(function (id) {
      if (fields[id]) setError(id, '');
    });
  }

  function mockLocation(reason) {
    fillLocation({
      roadName: 'Main Street',
      sector: 'Sector 14',
      city: 'Gurugram',
      state: 'Haryana',
      pinCode: '122001'
    });
    locateStatus.textContent = reason + ' Populated with default local Sector values.';
  }

  if (locateBtn) {
    locateBtn.addEventListener('click', function () {
      if (!navigator.geolocation) { 
        mockLocation('Geolocation not supported by browser.'); 
        return; 
      }
      locateStatus.textContent = 'Locating...';
      locateBtn.disabled = true;
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = pos.coords.latitude;
          var lon = pos.coords.longitude;
          var coords = 'Lat ' + lat.toFixed(4) + ', Lng ' + lon.toFixed(4);
          fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lon)
            .then(function (r) { return r.json(); })
            .then(function (d) {
              var a = d.address || {};
              fillLocation({
                roadName: a.road || 'Main Street',
                sector: a.suburb || a.neighbourhood || 'Sector 14',
                city: a.city || a.town || a.village || 'Gurugram',
                state: a.state || 'Haryana',
                pinCode: a.postcode || '122001'
              });
              locateStatus.textContent = 'Location acquired (' + coords + ').';
            })
            .catch(function () {
              mockLocation('Found ' + coords + '.');
            })
            .then(function () { 
              locateBtn.disabled = false; 
            });
        },
        function () {
          mockLocation('GPS signal unavailable.');
          locateBtn.disabled = false;
        },
        { timeout: 8000 }
      );
    });
  }

  function showToast(message) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.classList.add('show');
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var firstInvalid = null;
    Object.keys(fields).forEach(function (id) {
      if (!validateField(id) && !firstInvalid) {
        firstInvalid = id;
      }
    });
    if (firstInvalid) { 
      document.getElementById(firstInvalid).focus(); 
      return; 
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Report...';
    var authorName = (currentUser && currentUser.name) ? currentUser.name : 'Madhav Bhartia';
    var roadName = document.getElementById('road-name').value.trim();
    var sector = document.getElementById('sector').value.trim();
    var city = document.getElementById('city').value.trim();
    var stateInput = document.getElementById('state');
    var state = stateInput ? stateInput.value.trim() : '';
    var pinCode = document.getElementById('pin-code').value.trim();
    var reportId = 'REP-' + Math.floor(1000 + Math.random() * 9000);
    
    var newReport = {
      id: reportId,
      category: 'streetlight',
      priority: getSelectedPriority(),
      title: 'Broken Streetlight on ' + roadName,
      location: roadName + ', ' + sector + (city ? ', ' + city : '') + (pinCode ? ' - ' + pinCode : ''),
      roadName: roadName,
      sector: sector,
      city: city,
      state: state,
      pinCode: pinCode,
      poleId: document.getElementById('pole-id').value.trim(),
      issueType: document.getElementById('issue-type').value,
      polePosition: document.getElementById('pole-position').value,
      severity: parseInt(slider.value, 10),
      status: 'Reported',
      timestamp: new Date().toISOString(),
      time: 'Just now',
      author: authorName
    };

    try {
      var res = await fetch('/api/form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport)
      });
      if (!res.ok) throw new Error('Failed to submit report');
      showToast('Report ' + reportId + ' submitted successfully!');
      setTimeout(function () { 
        window.location.href = 'submitted.html'; 
      }, 1200);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Report';
      showToast('Failed to submit report. Please try again.');
    }
  });
})();