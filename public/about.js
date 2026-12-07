(function () {
  try {
    var user = JSON.parse(localStorage.getItem('civic_current_user'));
    var link = document.getElementById('account-link');
    if (user && user.name && link) {
      link.textContent = user.name;
    }
  } catch (e) {}
})();
