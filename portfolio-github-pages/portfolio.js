async function startPortfolio() {
  const projects = [
    {title:'片刻', type:'产品体验 · 示例', word:'Pause', tone:'lilac', description:'一个以日常记录为主题的移动产品概念。案例可在此补充用户问题、关键流程和界面细节。'},
    {title:'物与形', type:'视觉识别 · 示例', word:'Form', tone:'green', description:'围绕字形、比例与留白展开的视觉识别概念。案例可在此展示标志、视觉系统与应用。'},
    {title:'日常档案', type:'编辑设计 · 示例', word:'Archive', tone:'rose', description:'从日常素材出发的编辑设计概念。案例可在此补充版式、图文关系与系列页面。'},
    {title:'流动界面', type:'交互动效 · 示例', word:'Flow', tone:'blue', description:'围绕状态变化和节奏的交互动效概念。案例可在此呈现关键过渡与交互反馈。'}
  ];


  // Add an images array of local paths to any project to replace its sample gallery.
  const db = await openContentStore().catch(() => null);
  const content = await contentTransaction(db, 'readonly', store => store.get('site')).catch(() => null) ?? {};
  content.text ??= {};
  content.images ??= {};
  content.projects ??= [];

  const textGroups = [
    ['首页', [
      ['首页主标题', '.story-cover h1'], ['首页副标题', '.story-caption'],
      ['第二幕标签', '.story-profile .label'], ['第二幕标题', '.story-profile h2', true],
      ['第二幕链接', '.story-profile a'], ['第三幕标签', '.story-process .label'],
      ['第三幕标题', '.story-process h2', true], ['第三幕链接', '.story-process a']
    ]],
    ['关于我', [['英文标题', '.profile .label'], ['中文标题', '.profile h2'], ['个人简介', '.profile p:last-child', true]]],
    ['精选作品', [['英文标题', '#work h2'], ['中文标题', '#work .section-head p']]],
    ['核心优势', [
      ['英文标题', '#strengths h2'], ['中文标题', '#strengths > p'],
      ...Array.from({length: 4}, (_, index) => {
        const prefix = '.strength-grid button:nth-child(' + (index + 1) + ')';
        return [['卡片 ' + (index + 1) + ' 标题', prefix + ' strong'], ['卡片 ' + (index + 1) + ' 说明', prefix + ' small', true]];
      }).flat()
    ]],
    ['联系与导航', [
      ['联系区小标题', '#contact > p'], ['联系标题第一行', '#contact-title span'],
      ['联系标题第二行', '#contact-title em'], ['邮箱', '.contact-details div:first-child dd'],
      ['电话', '.contact-details div:last-child dd'], ['页脚署名', '.contact-footer span'],
      ['首页导航', '.bar nav a:nth-of-type(1)'], ['关于导航', '.bar nav a:nth-of-type(2)'],
      ['作品导航', '.bar nav a:nth-of-type(3)'], ['联系导航', '.nav-contact']
    ]]
  ];

  const imageSlots = [
    ['导航头像', 'avatar', '.brand-avatar img'],
    ['开场第一、二幕图片', 'reach', '.story-reach'],
    ['开场第三幕图片', 'seated', '.story-seated img'],
    ['个人简介图片', 'profile', '.profile img'],
    ['横向画廊第一排', 'gallery0'],
    ['横向画廊第二排', 'gallery1']
  ];

  for (const [, fields] of textGroups) {
    for (const [, selector] of fields) {
      if (typeof content.text[selector] !== 'string') continue;
      const node = document.querySelector(selector);
      const lines = content.text[selector].split('\n');
      node.replaceChildren(...lines.flatMap((line, index) => index ? [document.createElement('br'), line] : [line]));
    }
  }
  for (const [, key, selector] of imageSlots) {
    if (selector && content.images[key]?.length) {
      for (const node of document.querySelectorAll(selector)) node.src = content.images[key][0];
    }
  }
  projects.forEach((project, index) => Object.assign(project, content.projects[index]));

  const palette = [['#101a32','#7da7ff'],['#12233d','#8dcaff'],['#141c37','#a9bcff'],['#0f2341','#c4ddff']];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function sampleImage(group, frame) {
    const [dark, light] = palette[group % palette.length];
    const rotation = frame * 31 + group * 17;
    const lines = Array.from({length: 26}, (_, i) =>
      '<ellipse cx="400" cy="240" rx="' + (65 + i * 12) + '" ry="' + (20 + i * 3) + '" opacity="' + (1 - i / 38) + '"/>'
    ).join('');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480"><defs><radialGradient id="g"><stop stop-color="' + light + '" stop-opacity=".32"/><stop offset="1" stop-color="' + dark + '"/></radialGradient><pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" fill="none" stroke="white" stroke-opacity=".10"/></pattern></defs><rect width="800" height="480" fill="' + dark + '"/><rect width="800" height="480" fill="url(#g)"/><rect width="800" height="480" fill="url(#p)"/><g fill="none" stroke="' + light + '" transform="rotate(' + rotation + ' 400 240)">' + lines + '</g><circle cx="' + (190 + frame * 39) + '" cy="' + (330 - frame * 18) + '" r="13" fill="' + light + '"/></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function image(source, lazy = false) {
    const picture = new Image();
    picture.alt = '';
    picture.decoding = 'async';
    picture.loading = lazy ? 'lazy' : 'eager';
    picture.src = source;
    return picture;
  }

  function cover(source, lazy) {
    const node = element('div', 'cover');
    node.append(image(source, lazy));
    return node;
  }

  function button(className, label) {
    const node = element('button', className);
    node.type = 'button';
    node.setAttribute('aria-label', label);
    return node;
  }

  function enableHorizontalScroll(row) {
    row.tabIndex = 0;
    row.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      row.scrollBy({left: row.clientWidth * (event.key === 'ArrowLeft' ? -.7 : .7), behavior: reduced.matches ? 'instant' : 'smooth'});
    });
  }

  const practice = document.querySelector('.practice');
  // Replace each row's source list with artwork paths when ready.
  for (let rowIndex = 0; rowIndex < 2; rowIndex++) {
    const row = element('div', 'art-row');
    row.setAttribute('aria-label', '设计图第 ' + (rowIndex + 1) + ' 行');
    const track = element('div', 'art-track');
    const group = element('div', 'art-group');
    const uploaded = content.images['gallery' + rowIndex];
    for (let index = 0; index < Math.max(8, uploaded?.length ?? 0); index++) {
      const source = uploaded?.length ? uploaded[index % uploaded.length] : sampleImage((index + rowIndex) % 4, index + rowIndex * 2);
      group.append(image(source));
    }
    const duplicate = group.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    track.append(group, duplicate);
    row.append(track);
    practice.append(row);
    if (reduced.matches) enableHorizontalScroll(row);
  }

  const galleryObserver = new IntersectionObserver(([entry]) => {
    practice.classList.toggle('in-view', entry.isIntersecting);
  });
  galleryObserver.observe(practice);
  const grid = document.querySelector('#projects');
  const dialog = document.querySelector('#case-title').closest('dialog');
  const lightbox = document.querySelector('#lightbox');
  const zoom = lightbox.querySelector('.zoom-image');
  const input = document.querySelector('#cover-input');
  const status = document.querySelector('#cover-status');
  const defaultStatus = status.textContent;
  let activeProject;

  function openZoom(source) {
    zoom.replaceChildren(cover(source));
    lightbox.showModal();
  }
  zoom.addEventListener('click', () => lightbox.close());

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
  }, {threshold: .16});

  projects.forEach((project, index) => {
    if (!project.images?.length) project.images = Array.from({length: 7}, (_, frame) => sampleImage(index, frame));
    project.frame = 0;
    const card = element('article', 'project');
    const media = element('div', 'project-media');
    const feature = button('media-button feature-screen', '放大片段 · ' + project.title);
    feature.append(cover(project.images[0]));
    feature.addEventListener('click', () => openZoom(project.images[project.frame]));
    const thumbs = element('div', 'thumbs');
    thumbs.setAttribute('aria-label', project.title + '的小屏预览');
    enableHorizontalScroll(thumbs);

    thumbs.dataset.direction = index % 2 === 0 ? 'left' : 'right';
    thumbs.classList.toggle('short-gallery', project.images.length <= 4);
    const track = element('div', 'thumb-track');
    const thumbnailGroups = (project.images.length > 4 ? [false, true] : [false]).map(repeated => {
      const group = element('div', 'thumb-group');
      if (repeated) group.setAttribute('aria-hidden', 'true');
      track.append(group);
      return project.images.map((source, frame) => {
        const thumb = button('media-button', '放大' + project.title + '的图片 ' + (frame + 1));
        thumb.setAttribute('aria-current', String(frame === 0));
        thumb.append(cover(source, true));
        thumb.addEventListener('click', () => {
          showFrame(frame);
          openZoom(project.images[frame]);
        });
        if (repeated) thumb.tabIndex = -1;
        group.append(thumb);
        return thumb;
      });
    });

    thumbs.append(track);

    function showFrame(frame) {
      project.frame = frame;
      const screen = feature.firstElementChild;
      const next = image(project.images[frame]);
      const previous = screen.lastElementChild;
      screen.replaceChildren(previous, next);
      previous.classList.add('outgoing');
      next.classList.add('incoming');
      const reveal = () => requestAnimationFrame(() => {
        requestAnimationFrame(() => next.classList.remove('incoming'));
      });
      next.decode().then(reveal, reveal);
      for (const controls of thumbnailGroups) controls.forEach((thumb, position) => thumb.setAttribute('aria-current', String(position === frame)));
    }

    const copy = element('div', 'project-copy');
    const detail = element('button', 'project-link', '查看案例');
    detail.type = 'button';
    detail.addEventListener('click', () => {
      activeProject = project;
      document.querySelector('#case-title').textContent = project.title;
      document.querySelector('#case-type').textContent = project.type;
      document.querySelector('#case-description').textContent = project.description;
      document.querySelector('#case-cover').replaceChildren(cover(project.images[project.frame]));
      input.value = '';
      status.textContent = defaultStatus;
      dialog.showModal();
    });
    copy.append(element('small', '', project.type), element('strong', '', project.title), element('span', '', project.description), detail);
    media.append(feature, thumbs);
    card.append(media, copy);
    grid.append(card);
    project.card = card;
    project.refreshCover = () => {
      for (const controls of thumbnailGroups) controls[0].replaceChildren(cover(project.images[0]));
      showFrame(0);
    };
    observer.observe(card);
    project.advance = () => {
      if (project.images.length > 1 && !card.hidden && card.classList.contains('in-view') && !media.matches(':hover,:focus-within')) {
        showFrame((project.frame + 1) % project.images.length);
      }
    };
  });

  setInterval(() => {
    if (!reduced.matches && !document.hidden && !document.querySelector('dialog[open]')) {
      projects.forEach(project => project.advance());
    }
  }, 3400);

  const filters = document.querySelector('#filters');
  const categories = projects.map(project => project.type.split(' · ')[0]);
  for (const category of ['全部', ...new Set(categories)]) {
    const filter = button('', category);
    filter.textContent = category;
    filter.setAttribute('aria-pressed', String(category === '全部'));
    filters.append(filter);
    filter.addEventListener('click', () => {
      for (const control of filters.children) control.setAttribute('aria-pressed', String(control === filter));
      projects.forEach((project, index) => {
        project.card.hidden = category !== '全部' && category !== categories[index];
      });
    });
  }

  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file || !activeProject) return;
    const project = activeProject;
    const url = URL.createObjectURL(file);
    try {
      await image(url).decode();
    } catch {
      URL.revokeObjectURL(url);
      if (activeProject === project && input.files[0] === file) status.textContent = '无法读取这张图片。';
      return;
    }
    if (input.files[0] !== file || activeProject !== project || !dialog.open) {
      URL.revokeObjectURL(url);
      return;
    }
    const previous = project.images[0];
    project.images[0] = url;
    project.refreshCover();
    document.querySelector('#case-cover').replaceChildren(cover(url));
    if (previous.startsWith('blob:')) URL.revokeObjectURL(previous);
    status.textContent = '已替换当前预览封面。';
  });

  for (const modal of [dialog, lightbox]) {
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.close();
    });
  }

  for (const strength of document.querySelectorAll('.strength-grid button')) {
    strength.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const area = strength.getBoundingClientRect();
      strength.style.setProperty('--px', (event.clientX - area.left) + 'px');
      strength.style.setProperty('--py', (event.clientY - area.top) + 'px');
    });
    strength.addEventListener('click', () => {
      strength.setAttribute('aria-pressed', String(strength.getAttribute('aria-pressed') !== 'true'));
    });
  }

  const nav = document.querySelector('nav');
  const glide = element('span', 'nav-glide');
  glide.setAttribute('aria-hidden', 'true');
  nav.prepend(glide);
  for (const link of nav.querySelectorAll('a')) {
    function moveGlide() {
      glide.style.width = link.offsetWidth + 'px';
      glide.style.transform = 'translateX(' + link.offsetLeft + 'px)';
      glide.classList.add('active');
    }
    link.addEventListener('pointerenter', moveGlide);
    link.addEventListener('focus', moveGlide);
  }
  nav.addEventListener('pointerleave', () => glide.classList.remove('active'));
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) glide.classList.remove('active');
  });





  const story = document.querySelector('.intro-story');
  const panels = [...story.querySelectorAll('.story-panel')];
  const nextScene = story.querySelector('.story-next');
  let chapter = 0;

  function advanceStory() {
    chapter = (chapter + 1) % panels.length;
    panels.forEach((panel, position) => {
      const active = position === chapter;
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });
  }

  nextScene.addEventListener('click', advanceStory);
  story.addEventListener('click', event => {
    if (!event.target.closest('a,button')) advanceStory();
  });

  const water = document.querySelector('.water-surface');
  const surface = water.getContext('2d');
  if (surface) {
    const waves = [];
    let lastPoint;
    let waterFrame = 0;
    let waterBounds;

    function resizeWater() {
      waterBounds = water.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio || 1, 2);
      water.width = Math.round(waterBounds.width * scale);
      water.height = Math.round(waterBounds.height * scale);
      surface.setTransform(scale, 0, 0, scale, 0, 0);
    }
    window.addEventListener('resize', resizeWater);
    resizeWater();

    function paintWater(now) {
      surface.clearRect(0, 0, waterBounds.width, waterBounds.height);
      for (let index = waves.length - 1; index >= 0; index--) {
        const wave = waves[index];
        const age = (now - wave.time) / 1150;
        if (age >= 1) {
          waves.splice(index, 1);
          continue;
        }
        for (let ring = 0; ring < 3; ring++) {
          const radius = 12 + age * 92 - ring * 11;
          if (radius < 4) continue;
          const alpha = (1 - age) ** 2 * (.42 - ring * .08);
          const light = surface.createLinearGradient(wave.x - radius, wave.y - radius, wave.x + radius, wave.y + radius);
          light.addColorStop(0, 'rgba(219,239,255,' + alpha + ')');
          light.addColorStop(.46, 'rgba(99,161,244,0)');
          light.addColorStop(.82, 'rgba(166,207,255,' + alpha * .66 + ')');
          light.addColorStop(1, 'rgba(99,161,244,0)');
          surface.strokeStyle = light;
          surface.lineWidth = ring === 0 ? 1.8 : 1;
          surface.beginPath();
          surface.ellipse(wave.x, wave.y, radius, radius * .61, -.23, 0, Math.PI * 2);
          surface.stroke();
        }
      }
      waterFrame = waves.length ? requestAnimationFrame(paintWater) : 0;
    }

    window.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      const now = performance.now();
      const x = event.clientX;
      const y = event.clientY;
      if (lastPoint && (now - lastPoint.time < 40 || Math.hypot(x - lastPoint.x, y - lastPoint.y) < 15)) return;
      lastPoint = {x, y, time: now};
      waves.push(lastPoint);
      if (!waterFrame) waterFrame = requestAnimationFrame(paintWater);
    }, {passive: true});
    document.documentElement.addEventListener('pointerleave', () => { lastPoint = undefined; });
  }
  setupEditor({db, content, projects, textGroups, imageSlots});
}

function openContentStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('designer-portfolio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('content');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Storage unavailable'));
  });
}

async function contentTransaction(db, mode, operation) {
  if (!db) throw new Error('Storage unavailable');
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('content', mode);
    const request = operation(transaction.objectStore('content'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function readArtwork(file) {
  if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type)) throw new Error('请选择 PNG、JPG、WebP、GIF 或 AVIF 图片。');
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('这张图片读取失败。'));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = source;
  await image.decode().catch(() => { throw new Error('这张图片无法显示。'); });
  return source;
}

function setupEditor({db, content, projects, textGroups, imageSlots}) {
  const editor = document.querySelector('#content-editor');
  const form = document.querySelector('#content-form');
  const fields = document.querySelector('#editor-fields');
  const status = document.querySelector('#editor-status');
  const save = form.querySelector('[type=submit]');
  const close = document.querySelector('#editor-close');
  let draft;
  let pending = 0;
  let saving = false;

  function refreshButtons() {
    save.disabled = !db || pending > 0 || saving;
    close.disabled = saving;
  }

  function section(title, expanded = false) {
    const group = document.createElement('details');
    const summary = document.createElement('summary');
    const body = document.createElement('div');
    summary.textContent = title;
    group.open = expanded;
    body.className = 'editor-group';
    group.append(summary, body);
    fields.append(group);
    return body;
  }

  function textField(group, label, value, multiline, update) {
    const wrapper = document.createElement('label');
    const control = document.createElement(multiline ? 'textarea' : 'input');
    wrapper.textContent = label;
    control.value = value;
    control.addEventListener('input', () => update(control.value));
    wrapper.append(control);
    group.append(wrapper);
  }

  function artworkField(group, title, current, multiple, update) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    const previews = document.createElement('div');
    let items = current.slice();
    label.textContent = title;
    input.type = 'file';
    input.multiple = multiple;
    input.accept = 'image/png,image/jpeg,image/webp,image/gif,image/avif';
    previews.className = 'editor-artwork';

    function render() {
      previews.replaceChildren();
      items.forEach((source, index) => {
        const tile = document.createElement('div');
        const image = new Image();
        const remove = document.createElement('button');
        image.src = source;
        image.alt = '';
        remove.type = 'button';
        remove.textContent = '移除';
        remove.setAttribute('aria-label', '移除' + title + '第 ' + (index + 1) + ' 张图');
        remove.addEventListener('click', () => {
          items.splice(index, 1);
          update(items.slice());
          render();
        });
        tile.append(image, remove);
        previews.append(tile);
      });
    }

    input.addEventListener('change', async () => {
      const files = [...input.files];
      if (!files.length) return;
      const activeDraft = draft;
      input.value = '';
      input.disabled = true;
      pending++;
      refreshButtons();
      try {
        const sources = await Promise.all(files.map(readArtwork));
        if (draft !== activeDraft) return;
        items = multiple ? items.concat(sources) : sources;
        update(items.slice());
        render();
        status.textContent = '图片已加入编辑，保存后生效。';
      } catch (error) {
        if (draft === activeDraft) status.textContent = error.message;
      } finally {
        pending--;
        input.disabled = false;
        refreshButtons();
      }
    });
    label.append(input);
    group.append(label, previews);
    render();
  }

  document.querySelector('#edit-content').addEventListener('click', () => {
    draft = structuredClone(content);
    fields.replaceChildren();
    status.textContent = db ? '' : '当前浏览器无法保存本地内容。';
    for (const [title, groupFields] of textGroups) {
      const group = section(title, title === '首页');
      for (const [label, selector, multiline] of groupFields) {
        const original = document.querySelector(selector).cloneNode(true);
        for (const lineBreak of original.querySelectorAll('br')) lineBreak.replaceWith('\n');
        textField(group, label, original.textContent, multiline, value => { draft.text[selector] = value; });
      }
    }
    const imagery = section('头像、开场与画廊图片');
    for (const [title, key, selector] of imageSlots) {
      artworkField(imagery, title, draft.images[key] ?? [], !selector, items => { draft.images[key] = items; });
    }
    projects.forEach((project, index) => {
      const group = section('案例 ' + (index + 1) + ' · ' + project.title);
      const entry = draft.projects[index] ??= {};
      for (const [key, label] of [['title', '项目名称'], ['type', '项目类别'], ['description', '项目说明']]) {
        textField(group, label, project[key], key === 'description', value => { entry[key] = value; });
      }
      artworkField(group, '案例图片（第一张为封面）', entry.images ?? [], true, items => { entry.images = items; });
    });
    refreshButtons();
    editor.showModal();
  });

  close.addEventListener('click', () => editor.close());
  editor.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
  editor.addEventListener('close', () => { draft = undefined; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!db || pending || saving || !draft) return;
    saving = true;
    refreshButtons();
    try {
      await contentTransaction(db, 'readwrite', store => store.put(draft, 'site'));
      location.reload();
    } catch {
      status.textContent = '保存失败，浏览器存储空间可能不足。';
      saving = false;
      refreshButtons();
    }
  });
}

startPortfolio();
