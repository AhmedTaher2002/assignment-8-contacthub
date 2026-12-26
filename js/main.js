var contactList = JSON.parse(localStorage.getItem("contacts") || "[]");
var editId = null;
var myModal = new bootstrap.Modal(document.getElementById("contactModal"));

renderAll();

document.getElementById("addContactBtn").onclick = openAdd;
document.getElementById("searchInput").oninput = searchNow;
document.getElementById("contactForm").onsubmit = saveContact;
document.getElementById("contactName").oninput = function () {
  changeAvatar();
  clearOneError("contactName");
};
document.getElementById("contactPhone").oninput = function () {
  clearOneError("contactPhone");
};
document.getElementById("contactEmail").oninput = function () {
  clearOneError("contactEmail");
};

document.getElementById("bellBtn").onclick = function () {
  Swal.fire({ toast: true, position: "top-end", icon: "info", title: "No new notifications", showConfirmButton: false, timer: 1500 });
};

document.getElementById("settingsBtn").onclick = function () {
  Swal.fire({ toast: true, position: "top-end", icon: "info", title: "Settings is not ready yet", showConfirmButton: false, timer: 1500 });
};

function saveData() {
  localStorage.setItem("contacts", JSON.stringify(contactList));
}

function renderAll() {
  showContacts(contactList);
  showSideLists();
  showNumbers();
}

function showContacts(arr) {
  var grid = document.getElementById("contactsGrid");
  document.getElementById('contactsSubtitle').innerHTML = 'Manage and organize your ' + contactList.length + ' contacts';

  if (arr.length == 0) {
    if (document.getElementById("searchInput").value != "") {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-magnifying-glass"></i></div><p class="empty-title">No contacts found</p><p class="empty-text">Try another name, phone number or email</p></div>';
    } else {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-address-book"></i></div><p class="empty-title">No contacts found</p><p class="empty-text">Click "Add Contact" to get started</p></div>';
    }
    return;
  }

  var html = "";
  for (var i = 0; i < arr.length; i++) {
    html += makeCard(arr[i]);
  }
  grid.innerHTML = html;
}

function makeCard(item) {
  var name = fixText(item.name);
  var phone = fixText(item.phone);
  var email = fixText(item.email || "");
  var address = fixText(item.address || "");

  var star = "";
  if (item.isFavorite) {
    star = '<div class="avatar-badge star"><i class="fa-solid fa-star"></i></div>';
  }

  var heart = "";
  if (item.isEmergency) {
    heart = '<div class="avatar-badge heart"><i class="fa-solid fa-heart-pulse"></i></div>';
  }

  var emailLine = "";
  if (item.email) {
    emailLine = '<div class="card-line"><div class="mini-icon mail"><i class="fa-solid fa-envelope"></i></div><span>' + email + "</span></div>";
  }

  var addressLine = "";
  if (item.address) {
    addressLine = '<div class="card-line"><div class="mini-icon pin"><i class="fa-solid fa-location-dot"></i></div><span>' + address + "</span></div>";
  }

  var tags = "";
  if (item.group) {
    tags += '<span class="tag ' + item.group + '">' + item.group + "</span>";
  }
  if (item.isEmergency) {
    tags += '<span class="tag emergency"><i class="fa-solid fa-heart-pulse"></i>Emergency</span>';
  }
  if (tags != "") {
    tags = '<div class="card-tags">' + tags + "</div>";
  }

  var mailBtn = "";
  if (item.email) {
    mailBtn = '<a class="action-btn mail" href="mailto:' + email + '" title="Send email"><i class="fa-solid fa-envelope"></i></a>';
  }

  var favClass = "action-btn";
  var favIcon = "fa-regular fa-star";
  if (item.isFavorite) {
    favClass = "action-btn star-on";
    favIcon = "fa-solid fa-star";
  }

  var emerClass = "action-btn";
  var emerIcon = "fa-regular fa-heart";
  if (item.isEmergency) {
    emerClass = "action-btn heart-on";
    emerIcon = "fa-solid fa-heart-pulse";
  }

  return '<div class="contact-card">' +
    '<div class="card-body-top">' +
      '<div class="card-head">' +
        '<div class="avatar-wrap">' +
          '<div class="avatar ' + avatarColor(item.name) + '">' + getInitials(item.name) + "</div>" + star + heart +
        "</div>" +
        '<div style="flex:1; min-width:0;">' +
          '<h3 class="card-name">' + name + "</h3>" +
          '<div class="card-line"><div class="mini-icon phone"><i class="fa-solid fa-phone"></i></div><span>' + phone + "</span></div>" +
        "</div>" +
      "</div>" +
      '<div class="card-details">' + emailLine + addressLine + "</div>" + tags +
    "</div>" +
    '<div class="card-footer">' +
      '<div class="footer-side">' +
        '<a class="action-btn call" href="tel:' + phone + '" title="Call"><i class="fa-solid fa-phone"></i></a>' + mailBtn +
      "</div>" +
      '<div class="footer-side">' +
        '<button class="' + favClass + '" title="Favorite" onclick="addFav(\'' + item.id + '\')"><i class="' + favIcon + '"></i></button>' +
        '<button class="' + emerClass + '" title="Emergency" onclick="addEmergency(\'' + item.id + '\')"><i class="' + emerIcon + '"></i></button>' +
        '<button class="action-btn edit" title="Edit" onclick="openEdit(\'' + item.id + '\')"><i class="fa-solid fa-pen"></i></button>' +
        '<button class="action-btn delete" title="Delete" onclick="delContact(\'' + item.id + '\')"><i class="fa-solid fa-trash"></i></button>' +
      "</div>" +
    "</div>" +
  "</div>";
}

function showSideLists() {
  var favs = [];
  var emers = [];

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].isFavorite) favs.push(contactList[i]);
    if (contactList[i].isEmergency) emers.push(contactList[i]);
  }

  fillList("favoritesList", favs, "fav", "No favorites yet");
  fillList("favoritesListMobile", favs, "fav", "No favorites yet");
  fillList("emergencyList", emers, "emer", "No emergency contacts");
  fillList("emergencyListMobile", emers, "emer", "No emergency contacts");
}

function fillList(id, arr, type, emptyMsg) {
  var box = document.getElementById(id);
  if (arr.length == 0) {
    box.innerHTML = '<p class="side-empty">' + emptyMsg + "</p>";
    return;
  }

  var html = "";
  for (var i = 0; i < arr.length; i++) {
    var c = arr[i];
    html += '<div class="side-item ' + type + '">' +
      '<div class="avatar small ' + avatarColor(c.name) + '">' + getInitials(c.name) + "</div>" +
      '<div class="side-item-text" onclick="openEdit(\'' + c.id + '\')">' +
        '<p class="side-item-name">' + fixText(c.name) + "</p>" +
        '<p class="side-item-phone">' + fixText(c.phone) + "</p>" +
      "</div>" +
      '<a class="side-call ' + type + '" href="tel:' + fixText(c.phone) + '"><i class="fa-solid fa-phone"></i></a>' +
    "</div>";
  }
  box.innerHTML = html;
}

function showNumbers() {
  var f = 0;
  var e = 0;
  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].isFavorite) f++;
    if (contactList[i].isEmergency) e++;
  }
  document.getElementById("totalCount").innerHTML = contactList.length;
  document.getElementById("favoriteCount").innerHTML = f;
  document.getElementById("emergencyCount").innerHTML = e;
}

function openAdd() {
  editId = null;
  document.getElementById("contactForm").reset();
  document.getElementById('modalTitle').innerHTML = 'Add New Contact';
  hideErrors();
  changeAvatar();
  document.querySelector("#contactModal .modal-body").scrollTop = 0;
  myModal.show();
}

function openEdit(id) {
  var c = getContact(id);
  if (!c) return;

  editId = id;
  document.getElementById("contactName").value = c.name;
  document.getElementById("contactPhone").value = c.phone;
  document.getElementById("contactEmail").value = c.email || "";
  document.getElementById("contactAddress").value = c.address || "";
  document.getElementById("contactGroup").value = c.group || "";
  document.getElementById("contactNotes").value = c.notes || "";
  document.getElementById("contactFavorite").checked = c.isFavorite;
  document.getElementById("contactEmergency").checked = c.isEmergency;
  document.getElementById('modalTitle').innerHTML = 'Edit Contact';

  hideErrors();
  changeAvatar();
  document.querySelector("#contactModal .modal-body").scrollTop = 0;
  myModal.show();
}

function getContact(id) {
  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].id == id) return contactList[i];
  }
  return null;
}

function saveContact(e) {
  e.preventDefault();

  var name = document.getElementById("contactName").value.trim();
  var phone = document.getElementById("contactPhone").value.trim();
  var email = document.getElementById("contactEmail").value.trim();
  var address = document.getElementById("contactAddress").value.trim();
  var group = document.getElementById("contactGroup").value;
  var notes = document.getElementById("contactNotes").value.trim();
  var isFav = document.getElementById("contactFavorite").checked;
  var isEmer = document.getElementById("contactEmergency").checked;

  if (checkForm(name, phone, email) == false) {
    return;
  }

  if (editId == null) {
    var obj = {
      id: "c" + Date.now() + Math.floor(Math.random() * 100),
      name: name,
      phone: phone,
      email: email,
      address: address,
      group: group,
      notes: notes,
      isFavorite: isFav,
      isEmergency: isEmer
    };
    contactList.push(obj);
    saveData();
    renderAll();
    myModal.hide();

    Swal.fire({ icon: "success", title: "Added!", text: name + " has been added to your contacts.", timer: 1600, showConfirmButton: false });
  } else {
    var c = getContact(editId);
    c.name = name;
    c.phone = phone;
    c.email = email;
    c.address = address;
    c.group = group;
    c.notes = notes;
    c.isFavorite = isFav;
    c.isEmergency = isEmer;

    saveData();
    renderAll();
    myModal.hide();

    Swal.fire({ icon: "success", title: "Updated!", text: name + " has been updated.", timer: 1600, showConfirmButton: false });
  }

  editId = null;
}

function checkForm(name, phone, email) {
  hideErrors();
  var ok = true;
  var first = "";

  var nameRegex = /^[A-Za-z\u0600-\u06FF\s.'-]{2,50}$/;

  if (name == "") {
    showError("contactName", "contactNameError", "Please write the contact name.");
    ok = false;
    first = "contactName";
  } else if (!nameRegex.test(name)) {
    showError("contactName", "contactNameError", "Please write a correct name (2 to 50 letters).");
    ok = false;
    first = "contactName";
  }

  var phoneRegex = /^(\+20|0020|0)?1[0125][0-9]{8}$/;
  var clean = phone.replace(/[\s\-()]/g, "");

  if (clean == "") {
    showError("contactPhone", "contactPhoneError", "Please write the phone number.");
    ok = false;
    if (first == "") first = "contactPhone";
  } else if (!phoneRegex.test(clean)) {
    showError("contactPhone", "contactPhoneError", "Write a correct number like 01012345678.");
    ok = false;
    if (first == "") first = "contactPhone";
  } else {
    for (var i = 0; i < contactList.length; i++) {
      if (contactList[i].id == editId) continue;
      if (contactList[i].phone.replace(/[\s\-()]/g, "") == clean) {
        showError("contactPhone", "contactPhoneError", "This number is already saved for " + contactList[i].name + ".");
        ok = false;
        if (first == "") first = "contactPhone";
      }
    }
  }

  if (email != "") {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      showError("contactEmail", "contactEmailError", "Please write a correct email like name@example.com.");
      ok = false;
      if (first == "") first = "contactEmail";
    }
  }

  if (first != "") {
    document.getElementById(first).focus();
  }

  return ok;
}

function showError(inputId, errorId, msg) {
  document.getElementById(inputId).classList.add("is-invalid");
  var box = document.getElementById(errorId);
  box.innerHTML = msg;
  box.classList.add("show");
}

function clearOneError(id){

  document.getElementById(id).classList.remove("is-invalid");
  document.getElementById(id + "Error").classList.remove("show");
}

function hideErrors() {
  var inputs = ["contactName", "contactPhone", "contactEmail"];
  var errs = ["contactNameError", "contactPhoneError", "contactEmailError"];
  for (var i = 0; i < inputs.length; i++) {
    document.getElementById(inputs[i]).classList.remove("is-invalid");
    document.getElementById(errs[i]).innerHTML = "";
    document.getElementById(errs[i]).classList.remove("show");
  }
}

function delContact(id) {
  var c = getContact(id);

  Swal.fire({
    title: "Are you sure?",
    html: "You are about to delete <b>" + fixText(c.name) + "</b>.<br>This can not be undone!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#e11d48",
    cancelButtonColor: "#6b7280",
    reverseButtons: true
  }).then(function (res) {
    if (res.isConfirmed) {
      var arr = [];
      for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].id != id) arr.push(contactList[i]);
      }
      contactList = arr;
      saveData();
      renderAll();

      Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Contact deleted", showConfirmButton: false, timer: 1500 });
    }
  });
}

function addFav(id) {
  var c = getContact(id);
  c.isFavorite = !c.isFavorite;
  saveData();
  renderAll();

  if (c.isFavorite) {
    Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Added to favorites", showConfirmButton: false, timer: 1400 });
  } else {
    Swal.fire({ toast: true, position: "top-end", icon: "info", title: "Removed from favorites", showConfirmButton: false, timer: 1400 });
  }
}

function addEmergency(id) {
  var c = getContact(id);
  c.isEmergency = !c.isEmergency;
  saveData();
  renderAll();

  if (c.isEmergency) {
    Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Added to emergency", showConfirmButton: false, timer: 1400 });
  } else {
    Swal.fire({ toast: true, position: "top-end", icon: "info", title: "Removed from emergency", showConfirmButton: false, timer: 1400 });
  }
}

function searchNow() {
  var txt = document.getElementById("searchInput").value.toLowerCase().trim();
  var arr = [];

  if (txt == "") {
    showContacts(contactList);
    return;
  }

  for (var i = 0; i < contactList.length; i++) {
    var c = contactList[i];
    var n = c.name.toLowerCase();
    var p = c.phone;
    var m = (c.email || "").toLowerCase();

    if (n.indexOf(txt) != -1 || p.indexOf(txt) != -1 || m.indexOf(txt) != -1) {
      arr.push(c);
    }
  }
  showContacts(arr);
}

function getInitials(name) {
  var parts = name.trim().split(" ");
  if (parts.length == 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function avatarColor(name) {
  var colors = ["av-blue", "av-violet", "av-green", "av-rose", "av-amber", "av-cyan", "av-indigo", "av-pink"];
  var num = 0;
  for (var i = 0; i < name.length; i++) {
    num += name.charCodeAt(i);
  }
  return colors[num % colors.length];
}

function fixText(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function changeAvatar() {
  var n = document.getElementById("contactName").value;
  var box = document.getElementById("avatarPreview");
  if (n.trim() == "") {
    box.innerHTML = "?";
  } else {
    box.innerHTML = getInitials(n);
  }
}
