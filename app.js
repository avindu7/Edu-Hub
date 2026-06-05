document.addEventListener('DOMContentLoaded', () => {
  const DB_NAME = 'MatrixDatabaseBlobDB';
  const DB_VERSION = 1;
  let db;

  // Dom Nodes Map Pointers
  const fileInputs = {
    papers: document.getElementById('upload-paper'),
    videos: document.getElementById('upload-video'),
    images: document.getElementById('upload-image'),
    avatar: document.getElementById('upload-avatar')
  };

  const uiContainers = {
    papers: document.getElementById('papers-container'),
    videos: document.getElementById('videos-container'),
    images: document.getElementById('images-container')
  };

  const bioControls = {
    name: document.getElementById('profile-name'),
    bio: document.getElementById('profile-bio'),
    img: document.getElementById('profile-img'),
    saveBtn: document.getElementById('save-profile')
  };

  // --- Initialize Raw Binary Object Store Engine ---
  const request = indexedDB.open(DB_NAME, DB_VERSION);

  request.onupgradeneeded = (event) => {
    const databaseInstance = event.target.result;
    ['papers', 'videos', 'images', 'profile'].forEach(storeName => {
      if (!databaseInstance.objectStoreNames.contains(storeName)) {
        databaseInstance.createObjectStore(storeName, { keyPath: 'id' });
      }
    });
  };

  request.onsuccess = (event) => {
    db = event.target.result;
    initializeWorkspace();
  };

  request.onerror = () => {
    console.error("SYS_ERR: Hardware storage interface validation crashed.");
  };

  function initializeWorkspace() {
    ['papers', 'videos', 'images'].forEach(sectionKey => buildGridDisplayLayout(sectionKey));
    loadProfileState();

    // Bind Native Event Streaming Observers
    Object.keys(fileInputs).forEach(keyType => {
      if (keyType !== 'avatar') {
        fileInputs[keyType].addEventListener('change', (e) => processUploadPipeline(e, keyType));
      } else {
        fileInputs[keyType].addEventListener('change', processAvatarPipeline);
      }
    });

    bioControls.saveBtn.addEventListener('click', () => {
      const updatedProfile = {
        id: 'user_profile',
        name: bioControls.name.innerText.trim(),
        bio: bioControls.bio.innerText.trim(),
        avatarUrl: bioControls.img.src
      };

      const transaction = db.transaction(['profile'], 'readwrite');
      transaction.objectStore('profile').put(updatedProfile);
      transaction.oncomplete = () => alert("SYSTEM CONFIG: Core profile settings saved.");
    });
  }

  // --- Processing Clean Raw Binary Files ---
  function processUploadPipeline(event, targetCollectionKey) {
    const activeFile = event.target.files[0];
    if (!activeFile) return;

    const uniqueIdStr = 'node_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    
    // Store raw file object directly as a clean binary blob payload
    const filePayload = {
      id: uniqueIdStr,
      title: activeFile.name,
      fileBlob: activeFile,
      mimeType: activeFile.type
    };

    const transaction = db.transaction([targetCollectionKey], 'readwrite');
    const store = transaction.objectStore(targetCollectionKey);
    store.add(filePayload);

    transaction.oncomplete = () => {
      buildGridDisplayLayout(targetCollectionKey);
      event.target.value = ''; // Safely clear upload path cache
    };
  }

  function processAvatarPipeline(event) {
    const avatarFile = event.target.files[0];
    if (!avatarFile) return;

    // Avatars use local window ObjectURLs to avoid canvas string transformation errors
    const temporaryObjectUrl = URL.createObjectURL(avatarFile);
    bioControls.img.src = temporaryObjectUrl;
    
    const updatedProfile = {
      id: 'user_profile',
      name: bioControls.name.innerText.trim(),
      bio: bioControls.bio.innerText.trim(),
      avatarUrl: temporaryObjectUrl
    };

    const transaction = db.transaction(['profile'], 'readwrite');
    transaction.objectStore('profile').put(updatedProfile);
  }

  // --- Dynamic Opening Protocol Engine ---
  window.openMatrixRecord = function(targetElementId, targetCollectionKey) {
    const transaction = db.transaction([targetCollectionKey], 'readonly');
    const store = transaction.objectStore(targetCollectionKey);
    const getRequest = store.get(targetElementId);

    getRequest.onsuccess = () => {
      const record = getRequest.result;
      if (!record) return;

      const virtualObjectUrl = URL.createObjectURL(record.fileBlob);
      
      // Images and PDFs open in a sleek isolated workspace tab viewport
      if (targetCollectionKey === 'images' || record.mimeType === 'application/pdf') {
        const viewWindow = window.open();
        if (viewWindow) {
          viewWindow.document.write(`
            <title>${record.title}</title>
            <body style="margin:0; background:#040507; display:flex; align-items:center; justify-content:center; min-height:100vh;">
              <img src="${virtualObjectUrl}" style="max-width:100%; max-height:100vh; object-fit:contain; box-shadow: 0 0 30px rgba(0,0,0,0.8);" />
            body>
          `);
          return;
        }
      }

      // Fallback clean local download anchor logic
      const anchorNode = document.createElement('a');
      anchorNode.href = virtualObjectUrl;
      anchorNode.download = record.title;
      anchorNode.click();
    };
  };

  // --- Functional Deletion Node Protocol ---
  window.deleteMatrixRecord = function(targetElementId, targetCollectionKey) {
    const transaction = db.transaction([targetCollectionKey], 'readwrite');
    const store = transaction.objectStore(targetCollectionKey);
    store.delete(targetElementId);

    transaction.oncomplete = () => {
      buildGridDisplayLayout(targetCollectionKey);
    };
  };

  // --- Complete Grid Screen Builders ---
  function buildGridDisplayLayout(collectionKey) {
    const containerElement = uiContainers[collectionKey];
    containerElement.innerHTML = '';

    const transaction = db.transaction([collectionKey], 'readonly');
    const store = transaction.objectStore(collectionKey);
    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = () => {
      const recordsList = getAllRequest.result;

      if (!recordsList || recordsList.length === 0) {
        let emptyMessage = 'No data segments registered locally.';
        if (collectionKey === 'videos') emptyMessage = 'No visual video streams routed into terminal.';
        if (collectionKey === 'images') emptyMessage = 'No graphic map nodes injected into matrix array.';
        
        containerElement.innerHTML = `<p class="console-empty-msg">${emptyMessage}</p>`;
        return;
      }

      recordsList.forEach(record => {
        const dynamicCard = document.createElement('div');
        dynamicCard.className = 'rendered-item-card';

        // Render virtual hardware links pointing directly to the localized system stores
        const generatedBlobUrl = URL.createObjectURL(record.fileBlob);

        let graphicOutput = '';
        if (collectionKey === 'images') {
          graphicOutput = `
            <div class="media-click-wrapper" onclick="openMatrixRecord('${record.id}', '${collectionKey}')">
              <img src="${generatedBlobUrl}" alt="Matrix Graphic Content">
            </div>`;
        } else if (collectionKey === 'videos') {
          graphicOutput = `<video src="${generatedBlobUrl}" controls></video>`;
        } else if (collectionKey === 'papers') {
          graphicOutput = `
            <div class="media-click-wrapper" onclick="openMatrixRecord('${record.id}', '${collectionKey}')">
              <div class="document-icon-box"><span>[ CLICK TO OPEN ]</span></div>
            </div>`;
        }

        dynamicCard.innerHTML = `
          ${graphicOutput}
          <div class="item-meta-title" title="${record.title}">${record.title}</div>
          <div class="card-action-row">
            <button class="btn-action-open" onclick="openMatrixRecord('${record.id}', '${collectionKey}')">OPEN</button>
            <button class="btn-action-delete" onclick="deleteMatrixRecord('${record.id}', '${collectionKey}')">DEL</button>
          </div>
        `;
        containerElement.appendChild(dynamicCard);
      });
    };
  }

  function loadProfileState() {
    const transaction = db.transaction(['profile'], 'readonly');
    const store = transaction.objectStore('profile');
    const getRequest = store.get('user_profile');

    getRequest.onsuccess = () => {
      const data = getRequest.result;
      if (data) {
        bioControls.name.innerText = data.name || 'GHOST_OPERATIVE';
        bioControls.bio.innerText = data.bio || 'Deep Network Analyst.';
        if (data.avatarUrl) bioControls.img.src = data.avatarUrl;
      }
    };
  }
});