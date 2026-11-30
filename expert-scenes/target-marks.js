export async function targetMarks(task, viewport, camera, draw) {
  const response = await fetch('targets.json');
  if (!response.ok) throw Error('Could not load target labels');
  const entries = (await response.json())[task] || [];
  const tool = document.querySelector('#target-tool');
  const select = document.querySelector('#target-select');
  if (!entries.length) return () => {};
  const layer = document.createElement('div');
  layer.className = 'target-layer';
  viewport.append(layer);
  const pins = entries.map(({label, position}, index) => {
    select.add(new Option((index + 1) + '. ' + label, String(index)));
    const pin = document.createElement('button');
    pin.className = 'target-pin';
    pin.type = 'button';
    pin.append(String(index + 1));
    const name = document.createElement('span');
    name.className = 'target-name';
    name.textContent = label;
    pin.append(name);
    pin.setAttribute('aria-label', label);
    pin.title = label;
    pin.onclick = () => { select.value = String(index); draw(); };
    layer.append(pin);
    return {pin, point: new THREE.Vector3(...position)};
  });
  select.add(new Option('Hide markers', 'off'));
  tool.hidden = false;
  select.onchange = draw;
  const screen = new THREE.Vector3();
  return () => {
    const width = viewport.clientWidth, height = viewport.clientHeight;
    for (const [index, {pin, point}] of pins.entries()) {
      screen.copy(point).project(camera);
      pin.hidden = select.value === 'off' || Math.abs(screen.x) > 1 || Math.abs(screen.y) > 1 || Math.abs(screen.z) > 1;
      if (pin.hidden) continue;
      pin.style.left = (screen.x + 1) * width / 2 + 'px';
      pin.style.top = (1 - screen.y) * height / 2 + 'px';
      pin.classList.toggle('label-left', screen.x > 0);
      pin.setAttribute('aria-pressed', String(select.value === String(index)));
    }
  };
}
