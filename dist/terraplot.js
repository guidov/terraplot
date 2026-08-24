var ti = (e) => {
  throw TypeError(e);
};
var sn = (e, t, n) => t.has(e) || ti("Cannot " + n);
var j = (e, t, n) => (sn(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Mt = (e, t, n) => t.has(e) ? ti("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ft = (e, t, n, i) => (sn(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), le = (e, t, n) => (sn(e, t, "access private method"), n);
import * as L from "three";
import { Controls as Ds, Vector3 as nt, MOUSE as oe, TOUCH as ee, Quaternion as ei, Spherical as ni, Vector2 as yt, Ray as Os, Plane as Hs, MathUtils as ts, InstancedBufferGeometry as Js, Float32BufferAttribute as ii, InstancedInterleavedBuffer as En, InterleavedBufferAttribute as ne, WireframeGeometry as Zs, Box3 as zn, Sphere as es, ShaderMaterial as Ys, ShaderLib as De, UniformsUtils as ns, UniformsLib as Oe, Mesh as zs, Vector4 as Ee, Line3 as Ws, Matrix4 as Ls } from "three";
const si = { type: "change" }, Wn = { type: "start" }, is = { type: "end" }, Me = new Os(), oi = new Hs(), Vs = Math.cos(70 * ts.DEG2RAD), et = new nt(), dt = 2 * Math.PI, B = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, on = 1e-6;
class Ks extends Ds {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = B.NONE, this.target = new nt(), this.cursor = new nt(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: oe.ROTATE, MIDDLE: oe.DOLLY, RIGHT: oe.PAN }, this.touches = { ONE: ee.ROTATE, TWO: ee.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new nt(), this._lastQuaternion = new ei(), this._lastTargetPosition = new nt(), this._quat = new ei().setFromUnitVectors(t.up, new nt(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new ni(), this._sphericalDelta = new ni(), this._scale = 1, this._panOffset = new nt(), this._rotateStart = new yt(), this._rotateEnd = new yt(), this._rotateDelta = new yt(), this._panStart = new yt(), this._panEnd = new yt(), this._panDelta = new yt(), this._dollyStart = new yt(), this._dollyEnd = new yt(), this._dollyDelta = new yt(), this._dollyDirection = new nt(), this._mouse = new yt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = Bs.bind(this), this._onPointerDown = qs.bind(this), this._onPointerUp = Qs.bind(this), this._onContextMenu = so.bind(this), this._onMouseWheel = to.bind(this), this._onKeyDown = eo.bind(this), this._onTouchStart = no.bind(this), this._onTouchMove = io.bind(this), this._onMouseDown = Xs.bind(this), this._onMouseMove = $s.bind(this), this._interceptControlDown = oo.bind(this), this._interceptControlUp = ao.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
  }
  /**
   * Defines the visual representation of the cursor.
   *
   * @type {('auto'|'grab')}
   * @default 'auto'
   */
  set cursorStyle(t) {
    this._cursorStyle = t, t === "grab" ? this.domElement.style.cursor = "grab" : this.domElement.style.cursor = "auto";
  }
  get cursorStyle() {
    return this._cursorStyle;
  }
  connect(t) {
    super.connect(t), this.domElement.addEventListener("pointerdown", this._onPointerDown), this.domElement.addEventListener("pointercancel", this._onPointerUp), this.domElement.addEventListener("contextmenu", this._onContextMenu), this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: !1 }), this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: !0, capture: !0 }), this.domElement.style.touchAction = "none";
  }
  disconnect() {
    this.domElement.removeEventListener("pointerdown", this._onPointerDown), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.domElement.removeEventListener("pointercancel", this._onPointerUp), this.domElement.removeEventListener("wheel", this._onMouseWheel), this.domElement.removeEventListener("contextmenu", this._onContextMenu), this.stopListenToKeyEvents(), this.domElement.getRootNode().removeEventListener("keydown", this._interceptControlDown, { capture: !0 }), this.domElement.style.touchAction = "";
  }
  dispose() {
    this.disconnect();
  }
  /**
   * Get the current vertical rotation, in radians.
   *
   * @return {number} The current vertical rotation, in radians.
   */
  getPolarAngle() {
    return this._spherical.phi;
  }
  /**
   * Get the current horizontal rotation, in radians.
   *
   * @return {number} The current horizontal rotation, in radians.
   */
  getAzimuthalAngle() {
    return this._spherical.theta;
  }
  /**
   * Returns the distance from the camera to the target.
   *
   * @return {number} The distance from the camera to the target.
   */
  getDistance() {
    return this.object.position.distanceTo(this.target);
  }
  /**
   * Adds key event listeners to the given DOM element.
   * `window` is a recommended argument for using this method.
   *
   * @param {HTMLElement} domElement - The DOM element
   */
  listenToKeyEvents(t) {
    t.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = t;
  }
  /**
   * Removes the key event listener previously defined with `listenToKeyEvents()`.
   */
  stopListenToKeyEvents() {
    this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
  }
  /**
   * Save the current state of the controls. This can later be recovered with `reset()`.
   */
  saveState() {
    this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
  }
  /**
   * Reset the controls to their state from either the last time the `saveState()`
   * was called, or the initial state.
   */
  reset() {
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(si), this.update(), this.state = B.NONE;
  }
  /**
   * Programmatically pan the camera.
   *
   * @param {number} deltaX - The horizontal pan amount in pixels.
   * @param {number} deltaY - The vertical pan amount in pixels.
   */
  pan(t, n) {
    this._pan(t, n), this.update();
  }
  /**
   * Programmatically dolly in (zoom in for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyIn(t) {
    this._dollyIn(t), this.update();
  }
  /**
   * Programmatically dolly out (zoom out for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyOut(t) {
    this._dollyOut(t), this.update();
  }
  /**
   * Programmatically rotate the camera left (around the vertical axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateLeft(t) {
    this._rotateLeft(t), this.update();
  }
  /**
   * Programmatically rotate the camera up (around the horizontal axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateUp(t) {
    this._rotateUp(t), this.update();
  }
  update(t = null) {
    const n = this.object.position;
    et.copy(n).sub(this.target), et.applyQuaternion(this._quat), this._spherical.setFromVector3(et), this.autoRotate && this.state === B.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, s = this.maxAzimuthAngle;
    isFinite(i) && isFinite(s) && (i < -Math.PI ? i += dt : i > Math.PI && (i -= dt), s < -Math.PI ? s += dt : s > Math.PI && (s -= dt), i <= s ? this._spherical.theta = Math.max(i, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + s) / 2 ? Math.max(i, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let o = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const a = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), o = a != this._spherical.radius;
    }
    if (et.setFromSpherical(this._spherical), et.applyQuaternion(this._quatInverse), n.copy(this.target).add(et), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let a = null;
      if (this.object.isPerspectiveCamera) {
        const r = et.length();
        a = this._clampDistance(r * this._scale);
        const h = r - a;
        this.object.position.addScaledVector(this._dollyDirection, h), this.object.updateMatrixWorld(), o = !!h;
      } else if (this.object.isOrthographicCamera) {
        const r = new nt(this._mouse.x, this._mouse.y, 0);
        r.unproject(this.object);
        const h = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), o = h !== this.object.zoom;
        const c = new nt(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(r), this.object.updateMatrixWorld(), a = et.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      a !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position) : (Me.origin.copy(this.object.position), Me.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Me.direction)) < Vs ? this.object.lookAt(this.target) : (oi.setFromNormalAndCoplanarPoint(this.object.up, this.target), Me.intersectPlane(oi, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const a = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), a !== this.object.zoom && (this.object.updateProjectionMatrix(), o = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, o || this._lastPosition.distanceToSquared(this.object.position) > on || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > on || this._lastTargetPosition.distanceToSquared(this.target) > on ? (this.dispatchEvent(si), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? dt / 60 * this.autoRotateSpeed * t : dt / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(t) {
    const n = Math.abs(t * 0.01);
    return Math.pow(0.95, this.zoomSpeed * n);
  }
  _rotateLeft(t) {
    this._sphericalDelta.theta -= t;
  }
  _rotateUp(t) {
    this._sphericalDelta.phi -= t;
  }
  _panLeft(t, n) {
    et.setFromMatrixColumn(n, 0), et.multiplyScalar(-t), this._panOffset.add(et);
  }
  _panUp(t, n) {
    this.screenSpacePanning === !0 ? et.setFromMatrixColumn(n, 1) : (et.setFromMatrixColumn(n, 0), et.crossVectors(this.object.up, et)), et.multiplyScalar(t), this._panOffset.add(et);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, n) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const s = this.object.position;
      et.copy(s).sub(this.target);
      let o = et.length();
      o *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * o / i.clientHeight, this.object.matrix), this._panUp(2 * n * o / i.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / i.clientWidth, this.object.matrix), this._panUp(n * (this.object.top - this.object.bottom) / this.object.zoom / i.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(t, n) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const i = this.domElement.getBoundingClientRect(), s = t - i.left, o = n - i.top, a = i.width, r = i.height;
    this._mouse.x = s / a * 2 - 1, this._mouse.y = -(o / r) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(t) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, t));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(t) {
    this._rotateStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownDolly(t) {
    this._updateZoomParameters(t.clientX, t.clientX), this._dollyStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownPan(t) {
    this._panStart.set(t.clientX, t.clientY);
  }
  _handleMouseMoveRotate(t) {
    this._rotateEnd.set(t.clientX, t.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(dt * this._rotateDelta.x / n.clientHeight), this._rotateUp(dt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
  }
  _handleMouseMoveDolly(t) {
    this._dollyEnd.set(t.clientX, t.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
  }
  _handleMouseMovePan(t) {
    this._panEnd.set(t.clientX, t.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
  }
  _handleMouseWheel(t) {
    this._updateZoomParameters(t.clientX, t.clientY), t.deltaY < 0 ? this._dollyIn(this._getZoomScale(t.deltaY)) : t.deltaY > 0 && this._dollyOut(this._getZoomScale(t.deltaY)), this.update();
  }
  _handleKeyDown(t) {
    let n = !1;
    switch (t.code) {
      case this.keys.UP:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(dt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-dt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(dt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-dt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
        break;
    }
    n && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._rotateStart.set(i, s);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._panStart.set(i, s);
    }
  }
  _handleTouchStartDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, s = t.pageY - n.y, o = Math.sqrt(i * i + s * s);
    this._dollyStart.set(0, o);
  }
  _handleTouchStartDollyPan(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enablePan && this._handleTouchStartPan(t);
  }
  _handleTouchStartDollyRotate(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enableRotate && this._handleTouchStartRotate(t);
  }
  _handleTouchMoveRotate(t) {
    if (this._pointers.length == 1)
      this._rotateEnd.set(t.pageX, t.pageY);
    else {
      const i = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + i.x), o = 0.5 * (t.pageY + i.y);
      this._rotateEnd.set(s, o);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(dt * this._rotateDelta.x / n.clientHeight), this._rotateUp(dt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._panEnd.set(i, s);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, s = t.pageY - n.y, o = Math.sqrt(i * i + s * s);
    this._dollyEnd.set(0, o), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const a = (t.pageX + n.x) * 0.5, r = (t.pageY + n.y) * 0.5;
    this._updateZoomParameters(a, r);
  }
  _handleTouchMoveDollyPan(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enablePan && this._handleTouchMovePan(t);
  }
  _handleTouchMoveDollyRotate(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enableRotate && this._handleTouchMoveRotate(t);
  }
  // pointers
  _addPointer(t) {
    this._pointers.push(t.pointerId);
  }
  _removePointer(t) {
    delete this._pointerPositions[t.pointerId];
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == t.pointerId) {
        this._pointers.splice(n, 1);
        return;
      }
  }
  _isTrackingPointer(t) {
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == t.pointerId) return !0;
    return !1;
  }
  _trackPointer(t) {
    let n = this._pointerPositions[t.pointerId];
    n === void 0 && (n = new yt(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const n = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[n];
  }
  //
  _customWheelEvent(t) {
    const n = t.deltaMode, i = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (n) {
      case 1:
        i.deltaY *= 16;
        break;
      case 2:
        i.deltaY *= 100;
        break;
    }
    return t.ctrlKey && !this._controlActive && (i.deltaY *= 10), i;
  }
}
function qs(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function Bs(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Qs(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(is), this.state = B.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function Xs(e) {
  let t;
  switch (e.button) {
    case 0:
      t = this.mouseButtons.LEFT;
      break;
    case 1:
      t = this.mouseButtons.MIDDLE;
      break;
    case 2:
      t = this.mouseButtons.RIGHT;
      break;
    default:
      t = -1;
  }
  switch (t) {
    case oe.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = B.DOLLY;
      break;
    case oe.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = B.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = B.ROTATE;
      }
      break;
    case oe.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = B.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = B.PAN;
      }
      break;
    default:
      this.state = B.NONE;
  }
  this.state !== B.NONE && this.dispatchEvent(Wn);
}
function $s(e) {
  switch (this.state) {
    case B.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case B.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case B.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function to(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== B.NONE || (e.preventDefault(), this.dispatchEvent(Wn), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(is));
}
function eo(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function no(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case ee.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = B.TOUCH_ROTATE;
          break;
        case ee.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = B.TOUCH_PAN;
          break;
        default:
          this.state = B.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case ee.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = B.TOUCH_DOLLY_PAN;
          break;
        case ee.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = B.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = B.NONE;
      }
      break;
    default:
      this.state = B.NONE;
  }
  this.state !== B.NONE && this.dispatchEvent(Wn);
}
function io(e) {
  switch (this._trackPointer(e), this.state) {
    case B.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case B.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case B.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case B.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = B.NONE;
  }
}
function so(e) {
  this.enabled !== !1 && e.preventDefault();
}
function oo(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function ao(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const ai = new zn(), Ge = new nt();
class Ln extends Js {
  /**
   * Constructs a new line segments geometry.
   */
  constructor() {
    super(), this.isLineSegmentsGeometry = !0, this.type = "LineSegmentsGeometry";
    const t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], n = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], i = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
    this.setIndex(i), this.setAttribute("position", new ii(t, 3)), this.setAttribute("uv", new ii(n, 2));
  }
  /**
   * Applies the given 4x4 transformation matrix to the geometry.
   *
   * @param {Matrix4} matrix - The matrix to apply.
   * @return {LineSegmentsGeometry} A reference to this instance.
   */
  applyMatrix4(t) {
    const n = this.attributes.instanceStart, i = this.attributes.instanceEnd;
    return n !== void 0 && (n.applyMatrix4(t), i.applyMatrix4(t), n.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
  }
  /**
   * Sets the given line positions for this geometry. The length must be a multiple of six since
   * each line segment is defined by a start end vertex in the pattern `(xyz xyz)`.
   *
   * @param {Float32Array|Array<number>} array - The position data to set.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  setPositions(t) {
    let n;
    t instanceof Float32Array ? n = t : Array.isArray(t) && (n = new Float32Array(t));
    const i = new En(n, 6, 1);
    return this.setAttribute("instanceStart", new ne(i, 3, 0)), this.setAttribute("instanceEnd", new ne(i, 3, 3)), this.instanceCount = this.attributes.instanceStart.count, this.computeBoundingBox(), this.computeBoundingSphere(), this;
  }
  /**
   * Sets the given line colors for this geometry. The length must be a multiple of six since
   * each line segment is defined by a start end color in the pattern `(rgb rgb)`.
   *
   * @param {Float32Array|Array<number>} array - The position data to set.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  setColors(t) {
    let n;
    t instanceof Float32Array ? n = t : Array.isArray(t) && (n = new Float32Array(t));
    const i = new En(n, 6, 1);
    return this.setAttribute("instanceColorStart", new ne(i, 3, 0)), this.setAttribute("instanceColorEnd", new ne(i, 3, 3)), this;
  }
  /**
   * Setups this line segments geometry from the given wireframe geometry.
   *
   * @param {WireframeGeometry} geometry - The geometry that should be used as a data source for this geometry.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  fromWireframeGeometry(t) {
    return this.setPositions(t.attributes.position.array), this;
  }
  /**
   * Setups this line segments geometry from the given edges geometry.
   *
   * @param {EdgesGeometry} geometry - The geometry that should be used as a data source for this geometry.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  fromEdgesGeometry(t) {
    return this.setPositions(t.attributes.position.array), this;
  }
  /**
   * Setups this line segments geometry from the given mesh.
   *
   * @param {Mesh} mesh - The mesh geometry that should be used as a data source for this geometry.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  fromMesh(t) {
    return this.fromWireframeGeometry(new Zs(t.geometry)), this;
  }
  /**
   * Setups this line segments geometry from the given line segments.
   *
   * @param {LineSegments} lineSegments - The line segments that should be used as a data source for this geometry.
   * Assumes the source geometry is not using indices.
   * @return {LineSegmentsGeometry} A reference to this geometry.
   */
  fromLineSegments(t) {
    const n = t.geometry;
    return this.setPositions(n.attributes.position.array), this;
  }
  computeBoundingBox() {
    this.boundingBox === null && (this.boundingBox = new zn());
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    t !== void 0 && n !== void 0 && (this.boundingBox.setFromBufferAttribute(t), ai.setFromBufferAttribute(n), this.boundingBox.union(ai));
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new es()), this.boundingBox === null && this.computeBoundingBox();
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    if (t !== void 0 && n !== void 0) {
      const i = this.boundingSphere.center;
      this.boundingBox.getCenter(i);
      let s = 0;
      for (let o = 0, a = t.count; o < a; o++)
        Ge.fromBufferAttribute(t, o), s = Math.max(s, i.distanceToSquared(Ge)), Ge.fromBufferAttribute(n, o), s = Math.max(s, i.distanceToSquared(Ge));
      this.boundingSphere.radius = Math.sqrt(s), isNaN(this.boundingSphere.radius) && console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.", this);
    }
  }
  toJSON() {
  }
}
Oe.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new yt(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 }
  // todo FIX - maybe change to totalSize
};
De.line = {
  uniforms: ns.merge([
    Oe.common,
    Oe.fog,
    Oe.line
  ]),
  vertexShader: (
    /* glsl */
    `
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`
  ),
  fragmentShader: (
    /* glsl */
    `
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`
  )
};
class Vn extends Ys {
  /**
   * Constructs a new line segments geometry.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super({
      type: "LineMaterial",
      uniforms: ns.clone(De.line.uniforms),
      vertexShader: De.line.vertexShader,
      fragmentShader: De.line.fragmentShader,
      clipping: !0
      // required for clipping support
    }), this.isLineMaterial = !0, this.setValues(t);
  }
  /**
   * The material's color.
   *
   * @type {Color}
   * @default (1,1,1)
   */
  get color() {
    return this.uniforms.diffuse.value;
  }
  set color(t) {
    this.uniforms.diffuse.value = t;
  }
  /**
   * Whether the material's sizes (width, dash gaps) are in world units.
   *
   * @type {boolean}
   * @default false
   */
  get worldUnits() {
    return "WORLD_UNITS" in this.defines;
  }
  set worldUnits(t) {
    t === !0 !== this.worldUnits && (this.needsUpdate = !0), t === !0 ? this.defines.WORLD_UNITS = "" : delete this.defines.WORLD_UNITS;
  }
  /**
   * Controls line thickness in CSS pixel units when `worldUnits` is `false` (default),
   * or in world units when `worldUnits` is `true`.
   *
   * @type {number}
   * @default 1
   */
  get linewidth() {
    return this.uniforms.linewidth.value;
  }
  set linewidth(t) {
    this.uniforms.linewidth && (this.uniforms.linewidth.value = t);
  }
  /**
   * Whether the line is dashed, or solid.
   *
   * @type {boolean}
   * @default false
   */
  get dashed() {
    return "USE_DASH" in this.defines;
  }
  set dashed(t) {
    t === !0 !== this.dashed && (this.needsUpdate = !0), t === !0 ? this.defines.USE_DASH = "" : delete this.defines.USE_DASH;
  }
  /**
   * The scale of the dashes and gaps.
   *
   * @type {number}
   * @default 1
   */
  get dashScale() {
    return this.uniforms.dashScale.value;
  }
  set dashScale(t) {
    this.uniforms.dashScale.value = t;
  }
  /**
   * The size of the dash.
   *
   * @type {number}
   * @default 1
   */
  get dashSize() {
    return this.uniforms.dashSize.value;
  }
  set dashSize(t) {
    this.uniforms.dashSize.value = t;
  }
  /**
   * Where in the dash cycle the dash starts.
   *
   * @type {number}
   * @default 0
   */
  get dashOffset() {
    return this.uniforms.dashOffset.value;
  }
  set dashOffset(t) {
    this.uniforms.dashOffset.value = t;
  }
  /**
   * The size of the gap.
   *
   * @type {number}
   * @default 0
   */
  get gapSize() {
    return this.uniforms.gapSize.value;
  }
  set gapSize(t) {
    this.uniforms.gapSize.value = t;
  }
  /**
   * The opacity.
   *
   * @type {number}
   * @default 1
   */
  get opacity() {
    return this.uniforms.opacity.value;
  }
  set opacity(t) {
    this.uniforms && (this.uniforms.opacity.value = t);
  }
  /**
   * The size of the viewport, in screen pixels. This must be kept updated to make
   * screen-space rendering accurate. The `LineSegments2.onBeforeRender` callback
   * performs the update for visible objects.
   *
   * @type {Vector2}
   */
  get resolution() {
    return this.uniforms.resolution.value;
  }
  set resolution(t) {
    this.uniforms.resolution.value.copy(t);
  }
  /**
   * Whether to use alphaToCoverage or not. When enabled, this can improve the
   * anti-aliasing of line edges when using MSAA.
   *
   * @type {boolean}
   */
  get alphaToCoverage() {
    return "USE_ALPHA_TO_COVERAGE" in this.defines;
  }
  set alphaToCoverage(t) {
    this.defines && (t === !0 !== this.alphaToCoverage && (this.needsUpdate = !0), t === !0 ? this.defines.USE_ALPHA_TO_COVERAGE = "" : delete this.defines.USE_ALPHA_TO_COVERAGE);
  }
}
const an = new Ee(), ri = new nt(), ci = new nt(), it = new Ee(), st = new Ee(), Nt = new Ee(), rn = new nt(), cn = new Ls(), at = new Ws(), li = new nt(), ke = new zn(), _e = new es(), jt = new Ee();
let Rt, Kt;
function hi(e, t, n) {
  return jt.set(0, 0, -t, 1).applyMatrix4(e.projectionMatrix), jt.multiplyScalar(1 / jt.w), jt.x = Kt / n.width, jt.y = Kt / n.height, jt.applyMatrix4(e.projectionMatrixInverse), jt.multiplyScalar(1 / jt.w), Math.abs(Math.max(jt.x, jt.y));
}
function ro(e, t) {
  const n = e.matrixWorld, i = e.geometry, s = i.attributes.instanceStart, o = i.attributes.instanceEnd, a = Math.min(i.instanceCount, s.count);
  for (let r = 0, h = a; r < h; r++) {
    at.start.fromBufferAttribute(s, r), at.end.fromBufferAttribute(o, r), at.applyMatrix4(n);
    const c = new nt(), l = new nt();
    Rt.distanceSqToSegment(at.start, at.end, l, c), l.distanceTo(c) < Kt * 0.5 && t.push({
      point: l,
      pointOnLine: c,
      distance: Rt.origin.distanceTo(l),
      object: e,
      face: null,
      faceIndex: r,
      uv: null,
      uv1: null
    });
  }
}
function co(e, t, n) {
  const i = t.projectionMatrix, o = e.material.resolution, a = e.matrixWorld, r = e.geometry, h = r.attributes.instanceStart, c = r.attributes.instanceEnd, l = Math.min(r.instanceCount, h.count), f = -t.near;
  Rt.at(1, Nt), Nt.w = 1, Nt.applyMatrix4(t.matrixWorldInverse), Nt.applyMatrix4(i), Nt.multiplyScalar(1 / Nt.w), Nt.x *= o.x / 2, Nt.y *= o.y / 2, Nt.z = 0, rn.copy(Nt), cn.multiplyMatrices(t.matrixWorldInverse, a);
  for (let d = 0, u = l; d < u; d++) {
    if (it.fromBufferAttribute(h, d), st.fromBufferAttribute(c, d), it.w = 1, st.w = 1, it.applyMatrix4(cn), st.applyMatrix4(cn), it.z > f && st.z > f)
      continue;
    if (it.z > f) {
      const g = it.z - st.z, m = (it.z - f) / g;
      it.lerp(st, m);
    } else if (st.z > f) {
      const g = st.z - it.z, m = (st.z - f) / g;
      st.lerp(it, m);
    }
    it.applyMatrix4(i), st.applyMatrix4(i), it.multiplyScalar(1 / it.w), st.multiplyScalar(1 / st.w), it.x *= o.x / 2, it.y *= o.y / 2, st.x *= o.x / 2, st.y *= o.y / 2, at.start.copy(it), at.start.z = 0, at.end.copy(st), at.end.z = 0;
    const w = at.closestPointToPointParameter(rn, !0);
    at.at(w, li);
    const b = ts.lerp(it.z, st.z, w), y = b >= -1 && b <= 1, x = rn.distanceTo(li) < Kt * 0.5;
    if (y && x) {
      at.start.fromBufferAttribute(h, d), at.end.fromBufferAttribute(c, d), at.start.applyMatrix4(a), at.end.applyMatrix4(a);
      const g = new nt(), m = new nt();
      Rt.distanceSqToSegment(at.start, at.end, m, g), n.push({
        point: m,
        pointOnLine: g,
        distance: Rt.origin.distanceTo(m),
        object: e,
        face: null,
        faceIndex: d,
        uv: null,
        uv1: null
      });
    }
  }
}
class ss extends zs {
  /**
   * Constructs a new wide line.
   *
   * @param {LineSegmentsGeometry} [geometry] - The line geometry.
   * @param {LineMaterial} [material] - The line material.
   */
  constructor(t = new Ln(), n = new Vn({ color: Math.random() * 16777215 })) {
    super(t, n), this.isLineSegments2 = !0, this.type = "LineSegments2";
  }
  /**
   * Computes an array of distance values which are necessary for rendering dashed lines.
   * For each vertex in the geometry, the method calculates the cumulative length from the
   * current point to the very beginning of the line.
   *
   * @return {LineSegments2} A reference to this instance.
   */
  computeLineDistances() {
    const t = this.geometry, n = t.attributes.instanceStart, i = t.attributes.instanceEnd, s = new Float32Array(2 * n.count);
    for (let a = 0, r = 0, h = n.count; a < h; a++, r += 2)
      ri.fromBufferAttribute(n, a), ci.fromBufferAttribute(i, a), s[r] = r === 0 ? 0 : s[r - 1], s[r + 1] = s[r] + ri.distanceTo(ci);
    const o = new En(s, 2, 1);
    return t.setAttribute("instanceDistanceStart", new ne(o, 1, 0)), t.setAttribute("instanceDistanceEnd", new ne(o, 1, 1)), this;
  }
  /**
   * Computes intersection points between a casted ray and this instance.
   *
   * @param {Raycaster} raycaster - The raycaster.
   * @param {Array<Object>} intersects - The target array that holds the intersection points.
   */
  raycast(t, n) {
    const i = this.material.worldUnits, s = t.camera;
    s === null && !i && console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');
    const o = t.params.Line2 !== void 0 && t.params.Line2.threshold || 0;
    Rt = t.ray;
    const a = this.matrixWorld, r = this.geometry, h = this.material;
    Kt = h.linewidth + o, r.boundingSphere === null && r.computeBoundingSphere(), _e.copy(r.boundingSphere).applyMatrix4(a);
    let c;
    if (i)
      c = Kt * 0.5;
    else {
      const f = Math.max(s.near, _e.distanceToPoint(Rt.origin));
      c = hi(s, f, h.resolution);
    }
    if (_e.radius += c, Rt.intersectsSphere(_e) === !1)
      return;
    r.boundingBox === null && r.computeBoundingBox(), ke.copy(r.boundingBox).applyMatrix4(a);
    let l;
    if (i)
      l = Kt * 0.5;
    else {
      const f = Math.max(s.near, ke.distanceToPoint(Rt.origin));
      l = hi(s, f, h.resolution);
    }
    ke.expandByScalar(l), Rt.intersectsBox(ke) !== !1 && (i ? ro(this, n) : co(this, s, n));
  }
  onBeforeRender(t) {
    const n = this.material.uniforms;
    n && n.resolution && (t.getViewport(an), this.material.uniforms.resolution.value.set(an.z, an.w));
  }
}
function O(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
  return n;
}
function H(e) {
  return (t) => {
    const n = Math.max(0, Math.min(1, t)) * 255, i = Math.floor(n), s = n - i, o = Math.min(i + 1, 255);
    return [
      Math.round(e[i * 3] * (1 - s) + e[o * 3] * s),
      Math.round(e[i * 3 + 1] * (1 - s) + e[o * 3 + 1] * s),
      Math.round(e[i * 3 + 2] * (1 - s) + e[o * 3 + 2] * s)
    ];
  };
}
const ln = {
  algae: H(O("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: H(O("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: H(O("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: H(O("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: H(O("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: H(O("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: H(O("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: H(O("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: H(O("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: H(O("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: H(O("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: H(O("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: H(O("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: H(O("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: H(O("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: H(O("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: H(O("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: H(O("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: H(O("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: H(O("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: H(O("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: H(O("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: H(O("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: H(O("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: H(O("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: H(O("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: H(O("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: H(O("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: H(O("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: H(O("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: H(O("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: H(O("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: H(O("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: H(O("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: H(O("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: H(O("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: H(O("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: H(O("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: H(O("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: H(O("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: H(O("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: H(O("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: H(O("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: H(O("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function ct(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function Kn(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function os(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function Se() {
}
var me = 0.7, Je = 1 / me, ae = "\\s*([+-]?\\d+)\\s*", ge = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", It = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", lo = /^#([0-9a-f]{3,8})$/, ho = new RegExp(`^rgb\\(${ae},${ae},${ae}\\)$`), fo = new RegExp(`^rgb\\(${It},${It},${It}\\)$`), uo = new RegExp(`^rgba\\(${ae},${ae},${ae},${ge}\\)$`), po = new RegExp(`^rgba\\(${It},${It},${It},${ge}\\)$`), mo = new RegExp(`^hsl\\(${ge},${It},${It}\\)$`), go = new RegExp(`^hsla\\(${ge},${It},${It},${ge}\\)$`), fi = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};
Kn(Se, qn, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: di,
  // Deprecated! Use color.formatHex.
  formatHex: di,
  formatHex8: bo,
  formatHsl: yo,
  formatRgb: ui,
  toString: ui
});
function di() {
  return this.rgb().formatHex();
}
function bo() {
  return this.rgb().formatHex8();
}
function yo() {
  return as(this).formatHsl();
}
function ui() {
  return this.rgb().formatRgb();
}
function qn(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = lo.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? pi(t) : n === 3 ? new mt(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Fe(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Fe(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = ho.exec(e)) ? new mt(t[1], t[2], t[3], 1) : (t = fo.exec(e)) ? new mt(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = uo.exec(e)) ? Fe(t[1], t[2], t[3], t[4]) : (t = po.exec(e)) ? Fe(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = mo.exec(e)) ? bi(t[1], t[2] / 100, t[3] / 100, 1) : (t = go.exec(e)) ? bi(t[1], t[2] / 100, t[3] / 100, t[4]) : fi.hasOwnProperty(e) ? pi(fi[e]) : e === "transparent" ? new mt(NaN, NaN, NaN, 0) : null;
}
function pi(e) {
  return new mt(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Fe(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new mt(e, t, n, i);
}
function wo(e) {
  return e instanceof Se || (e = qn(e)), e ? (e = e.rgb(), new mt(e.r, e.g, e.b, e.opacity)) : new mt();
}
function Ze(e, t, n, i) {
  return arguments.length === 1 ? wo(e) : new mt(e, t, n, i ?? 1);
}
function mt(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
Kn(mt, Ze, os(Se, {
  brighter(e) {
    return e = e == null ? Je : Math.pow(Je, e), new mt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? me : Math.pow(me, e), new mt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new mt(qt(this.r), qt(this.g), qt(this.b), Ye(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: mi,
  // Deprecated! Use color.formatHex.
  formatHex: mi,
  formatHex8: xo,
  formatRgb: gi,
  toString: gi
}));
function mi() {
  return `#${Lt(this.r)}${Lt(this.g)}${Lt(this.b)}`;
}
function xo() {
  return `#${Lt(this.r)}${Lt(this.g)}${Lt(this.b)}${Lt((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function gi() {
  const e = Ye(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${qt(this.r)}, ${qt(this.g)}, ${qt(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Ye(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function qt(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Lt(e) {
  return e = qt(e), (e < 16 ? "0" : "") + e.toString(16);
}
function bi(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new kt(e, t, n, i);
}
function as(e) {
  if (e instanceof kt) return new kt(e.h, e.s, e.l, e.opacity);
  if (e instanceof Se || (e = qn(e)), !e) return new kt();
  if (e instanceof kt) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, s = Math.min(t, n, i), o = Math.max(t, n, i), a = NaN, r = o - s, h = (o + s) / 2;
  return r ? (t === o ? a = (n - i) / r + (n < i) * 6 : n === o ? a = (i - t) / r + 2 : a = (t - n) / r + 4, r /= h < 0.5 ? o + s : 2 - o - s, a *= 60) : r = h > 0 && h < 1 ? 0 : a, new kt(a, r, h, e.opacity);
}
function Eo(e, t, n, i) {
  return arguments.length === 1 ? as(e) : new kt(e, t, n, i ?? 1);
}
function kt(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
Kn(kt, Eo, os(Se, {
  brighter(e) {
    return e = e == null ? Je : Math.pow(Je, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? me : Math.pow(me, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, s = 2 * n - i;
    return new mt(
      hn(e >= 240 ? e - 240 : e + 120, s, i),
      hn(e, s, i),
      hn(e < 120 ? e + 240 : e - 120, s, i),
      this.opacity
    );
  },
  clamp() {
    return new kt(yi(this.h), Ne(this.s), Ne(this.l), Ye(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Ye(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${yi(this.h)}, ${Ne(this.s) * 100}%, ${Ne(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function yi(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Ne(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function hn(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function So(e, t, n, i, s) {
  var o = e * e, a = o * e;
  return ((1 - 3 * e + 3 * o - a) * t + (4 - 6 * o + 3 * a) * n + (1 + 3 * e + 3 * o - 3 * a) * i + a * s) / 6;
}
function vo(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), s = e[i], o = e[i + 1], a = i > 0 ? e[i - 1] : 2 * s - o, r = i < t - 1 ? e[i + 2] : 2 * o - s;
    return So((n - i / t) * t, a, s, o, r);
  };
}
const rs = (e) => () => e;
function Mo(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function Go(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function ko(e) {
  return (e = +e) == 1 ? cs : function(t, n) {
    return n - t ? Go(t, n, e) : rs(isNaN(t) ? n : t);
  };
}
function cs(e, t) {
  var n = t - e;
  return n ? Mo(e, n) : rs(isNaN(e) ? t : e);
}
(function e(t) {
  var n = ko(t);
  function i(s, o) {
    var a = n((s = Ze(s)).r, (o = Ze(o)).r), r = n(s.g, o.g), h = n(s.b, o.b), c = cs(s.opacity, o.opacity);
    return function(l) {
      return s.r = a(l), s.g = r(l), s.b = h(l), s.opacity = c(l), s + "";
    };
  }
  return i.gamma = e, i;
})(1);
function _o(e) {
  return function(t) {
    var n = t.length, i = new Array(n), s = new Array(n), o = new Array(n), a, r;
    for (a = 0; a < n; ++a)
      r = Ze(t[a]), i[a] = r.r || 0, s[a] = r.g || 0, o[a] = r.b || 0;
    return i = e(i), s = e(s), o = e(o), r.opacity = 1, function(h) {
      return r.r = i(h), r.g = s(h), r.b = o(h), r + "";
    };
  };
}
var Fo = _o(vo);
const St = (e) => Fo(e[e.length - 1]);
var No = new Array(3).concat(
  "d8b365f5f5f55ab4ac",
  "a6611adfc27d80cdc1018571",
  "a6611adfc27df5f5f580cdc1018571",
  "8c510ad8b365f6e8c3c7eae55ab4ac01665e",
  "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e",
  "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e",
  "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e",
  "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30",
  "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30"
).map(ct);
const wi = St(No);
var jo = new Array(3).concat(
  "ef8a62f7f7f767a9cf",
  "ca0020f4a58292c5de0571b0",
  "ca0020f4a582f7f7f792c5de0571b0",
  "b2182bef8a62fddbc7d1e5f067a9cf2166ac",
  "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac",
  "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac",
  "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac",
  "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061",
  "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061"
).map(ct);
const xi = St(jo);
var Po = new Array(3).concat(
  "fc8d59ffffbf91bfdb",
  "d7191cfdae61abd9e92c7bb6",
  "d7191cfdae61ffffbfabd9e92c7bb6",
  "d73027fc8d59fee090e0f3f891bfdb4575b4",
  "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4",
  "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4",
  "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4",
  "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695",
  "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695"
).map(ct);
const Ei = St(Po);
var Ro = new Array(3).concat(
  "fc8d59ffffbf99d594",
  "d7191cfdae61abdda42b83ba",
  "d7191cfdae61ffffbfabdda42b83ba",
  "d53e4ffc8d59fee08be6f59899d5943288bd",
  "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd",
  "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd",
  "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd",
  "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2",
  "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2"
).map(ct);
const Si = St(Ro);
var To = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(ct);
const Co = St(To);
var Io = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(ct);
const Uo = St(Io);
var Ao = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(ct);
const Do = St(Ao);
var Oo = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(ct);
const Ho = St(Oo);
var Jo = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(ct);
const Zo = St(Jo);
var Yo = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(ct);
const zo = St(Yo);
var Wo = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(ct);
const Lo = St(Wo);
var Vo = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(ct);
const Ko = St(Vo);
function tn(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const qo = tn(ct("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var Bo = tn(ct("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), Qo = tn(ct("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), Xo = tn(ct("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function ls(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function rt(e) {
  return (t) => ls(e(Math.max(0, Math.min(1, t))));
}
function je(e) {
  return (t) => ls(e(1 - Math.max(0, Math.min(1, t))));
}
const fn = {
  // Perceptually uniform sequential
  viridis: rt(qo),
  plasma: rt(Xo),
  inferno: rt(Qo),
  magma: rt(Bo),
  // Diverging — most useful for anomalies
  RdYlBu: rt(Ei),
  RdYlBu_r: je(Ei),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: rt(xi),
  RdBu_r: je(xi),
  BrBG: rt(wi),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: je(wi),
  Spectral: rt(Si),
  Spectral_r: je(Si),
  // Sequential multi-hue
  BuPu: rt(Co),
  YlGnBu: rt(Ho),
  // good for precip
  PuBuGn: rt(Do),
  // good for SST
  OrRd: rt(Uo),
  YlOrRd: rt(Zo),
  Blues: rt(zo),
  Greens: rt(Lo),
  Greys: rt(Ko)
  // cloud cover, wind speed
}, Nr = [
  {
    label: "Diverging (anomalies)",
    names: [
      "RdBu_r",
      "RdBu",
      "RdYlBu_r",
      "RdYlBu",
      "BrBG",
      "BrBG_r",
      "Spectral_r",
      "Spectral",
      "balance",
      "balance_r",
      "diff",
      "diff_r",
      "delta",
      "delta_r"
    ]
  },
  {
    label: "Perceptually uniform",
    names: [
      "viridis",
      "plasma",
      "inferno",
      "magma",
      "thermal",
      "haline",
      "solar",
      "ice",
      "ice_r",
      "deep",
      "dense"
    ]
  },
  {
    label: "Sequential (intensity)",
    names: [
      "YlGnBu",
      "PuBuGn",
      "BuPu",
      "OrRd",
      "YlOrRd",
      "Blues",
      "Greens",
      "Greys",
      "gray",
      "gray_r",
      "rain",
      "rain_r",
      "speed",
      "speed_r",
      "algae",
      "algae_r",
      "matter",
      "matter_r",
      "amp",
      "amp_r",
      "tarn",
      "tarn_r",
      "curl",
      "curl_r",
      "oxy",
      "oxy_r"
    ]
  },
  {
    label: "Cyclic",
    names: ["phase", "phase_r"]
  }
];
function Jt(e) {
  if (typeof e == "function") return e;
  if (typeof e == "string") {
    if (fn[e]) return fn[e];
    if (ln[e]) return ln[e];
    const t = [...Object.keys(fn), ...Object.keys(ln)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
function $o(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function ta(e, t) {
  let n, i;
  if (t === void 0)
    for (const s of e)
      s != null && (n === void 0 ? s >= s && (n = i = s) : (n > s && (n = s), i < s && (i = s)));
  else {
    let s = -1;
    for (let o of e)
      (o = t(o, ++s, e)) != null && (n === void 0 ? o >= o && (n = i = o) : (n > o && (n = o), i < o && (i = o)));
  }
  return [n, i];
}
class Bt {
  constructor() {
    this._partials = new Float64Array(32), this._n = 0;
  }
  add(t) {
    const n = this._partials;
    let i = 0;
    for (let s = 0; s < this._n && s < 32; s++) {
      const o = n[s], a = t + o, r = Math.abs(t) < Math.abs(o) ? t - (a - o) : o - (a - t);
      r && (n[i++] = r), t = a;
    }
    return n[i] = t, this._n = i + 1, this;
  }
  valueOf() {
    const t = this._partials;
    let n = this._n, i, s, o, a = 0;
    if (n > 0) {
      for (a = t[--n]; n > 0 && (i = a, s = t[--n], a = i + s, o = s - (a - i), !o); )
        ;
      n > 0 && (o < 0 && t[n - 1] < 0 || o > 0 && t[n - 1] > 0) && (s = o * 2, i = a + s, s == i - a && (a = i));
    }
    return a;
  }
}
const ea = Math.sqrt(50), na = Math.sqrt(10), ia = Math.sqrt(2);
function ze(e, t, n) {
  const i = (t - e) / Math.max(0, n), s = Math.floor(Math.log10(i)), o = i / Math.pow(10, s), a = o >= ea ? 10 : o >= na ? 5 : o >= ia ? 2 : 1;
  let r, h, c;
  return s < 0 ? (c = Math.pow(10, -s) / a, r = Math.round(e * c), h = Math.round(t * c), r / c < e && ++r, h / c > t && --h, c = -c) : (c = Math.pow(10, s) * a, r = Math.round(e / c), h = Math.round(t / c), r * c < e && ++r, h * c > t && --h), h < r && 0.5 <= n && n < 2 ? ze(e, t, n * 2) : [r, h, c];
}
function sa(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [s, o, a] = i ? ze(t, e, n) : ze(e, t, n);
  if (!(o >= s)) return [];
  const r = o - s + 1, h = new Array(r);
  if (i)
    if (a < 0) for (let c = 0; c < r; ++c) h[c] = (o - c) / -a;
    else for (let c = 0; c < r; ++c) h[c] = (o - c) * a;
  else if (a < 0) for (let c = 0; c < r; ++c) h[c] = (s + c) / -a;
  else for (let c = 0; c < r; ++c) h[c] = (s + c) * a;
  return h;
}
function oa(e, t, n) {
  return t = +t, e = +e, n = +n, ze(e, t, n)[2];
}
function aa(e, t, n) {
  let i;
  for (; ; ) {
    const s = oa(e, t, n);
    if (s === i || s === 0 || !isFinite(s))
      return [e, t];
    s > 0 ? (e = Math.floor(e / s) * s, t = Math.ceil(t / s) * s) : s < 0 && (e = Math.ceil(e * s) / s, t = Math.floor(t * s) / s), i = s;
  }
}
function ra(e) {
  return Math.max(1, Math.ceil(Math.log($o(e)) / Math.LN2) + 1);
}
function* ca(e) {
  for (const t of e)
    yield* t;
}
function hs(e) {
  return Array.from(ca(e));
}
function ie(e, t, n) {
  e = +e, t = +t, n = (s = arguments.length) < 2 ? (t = e, e = 0, 1) : s < 3 ? 1 : +n;
  for (var i = -1, s = Math.max(0, Math.ceil((t - e) / n)) | 0, o = new Array(s); ++i < s; )
    o[i] = e + i * n;
  return o;
}
var la = Array.prototype, ha = la.slice;
function fa(e, t) {
  return e - t;
}
function da(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const vi = (e) => () => e;
function ua(e, t) {
  for (var n = -1, i = t.length, s; ++n < i; ) if (s = pa(e, t[n])) return s;
  return 0;
}
function pa(e, t) {
  for (var n = t[0], i = t[1], s = -1, o = 0, a = e.length, r = a - 1; o < a; r = o++) {
    var h = e[o], c = h[0], l = h[1], f = e[r], d = f[0], u = f[1];
    if (ma(h, f, t)) return 0;
    l > i != u > i && n < (d - c) * (i - l) / (u - l) + c && (s = -s);
  }
  return s;
}
function ma(e, t, n) {
  var i;
  return ga(e, t, n) && ba(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function ga(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function ba(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function ya() {
}
var At = [
  [],
  [[[1, 1.5], [0.5, 1]]],
  [[[1.5, 1], [1, 1.5]]],
  [[[1.5, 1], [0.5, 1]]],
  [[[1, 0.5], [1.5, 1]]],
  [[[1, 1.5], [0.5, 1]], [[1, 0.5], [1.5, 1]]],
  [[[1, 0.5], [1, 1.5]]],
  [[[1, 0.5], [0.5, 1]]],
  [[[0.5, 1], [1, 0.5]]],
  [[[1, 1.5], [1, 0.5]]],
  [[[0.5, 1], [1, 0.5]], [[1.5, 1], [1, 1.5]]],
  [[[1.5, 1], [1, 0.5]]],
  [[[0.5, 1], [1.5, 1]]],
  [[[1, 1.5], [1.5, 1]]],
  [[[0.5, 1], [1, 1.5]]],
  []
];
function wa() {
  var e = 1, t = 1, n = ra, i = h;
  function s(c) {
    var l = n(c);
    if (Array.isArray(l))
      l = l.slice().sort(fa);
    else {
      const f = ta(c, xa);
      for (l = sa(...aa(f[0], f[1], l), l); l[l.length - 1] >= f[1]; ) l.pop();
      for (; l[1] < f[0]; ) l.shift();
    }
    return l.map((f) => o(c, f));
  }
  function o(c, l) {
    const f = l == null ? NaN : +l;
    if (isNaN(f)) throw new Error(`invalid value: ${l}`);
    var d = [], u = [];
    return a(c, f, function(p) {
      i(p, c, f), da(p) > 0 ? d.push([p]) : u.push(p);
    }), u.forEach(function(p) {
      for (var w = 0, b = d.length, y; w < b; ++w)
        if (ua((y = d[w])[0], p) !== -1) {
          y.push(p);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: l,
      coordinates: d
    };
  }
  function a(c, l, f) {
    var d = new Array(), u = new Array(), p, w, b, y, x, g;
    for (p = w = -1, y = Wt(c[0], l), At[y << 1].forEach(m); ++p < e - 1; )
      b = y, y = Wt(c[p + 1], l), At[b | y << 1].forEach(m);
    for (At[y << 0].forEach(m); ++w < t - 1; ) {
      for (p = -1, y = Wt(c[w * e + e], l), x = Wt(c[w * e], l), At[y << 1 | x << 2].forEach(m); ++p < e - 1; )
        b = y, y = Wt(c[w * e + e + p + 1], l), g = x, x = Wt(c[w * e + p + 1], l), At[b | y << 1 | x << 2 | g << 3].forEach(m);
      At[y | x << 3].forEach(m);
    }
    for (p = -1, x = c[w * e] >= l, At[x << 2].forEach(m); ++p < e - 1; )
      g = x, x = Wt(c[w * e + p + 1], l), At[x << 2 | g << 3].forEach(m);
    At[x << 3].forEach(m);
    function m(E) {
      var _ = [E[0][0] + p, E[0][1] + w], v = [E[1][0] + p, E[1][1] + w], M = r(_), N = r(v), F, G;
      (F = u[M]) ? (G = d[N]) ? (delete u[F.end], delete d[G.start], F === G ? (F.ring.push(v), f(F.ring)) : d[F.start] = u[G.end] = { start: F.start, end: G.end, ring: F.ring.concat(G.ring) }) : (delete u[F.end], F.ring.push(v), u[F.end = N] = F) : (F = d[N]) ? (G = u[M]) ? (delete d[F.start], delete u[G.end], F === G ? (F.ring.push(v), f(F.ring)) : d[G.start] = u[F.end] = { start: G.start, end: F.end, ring: G.ring.concat(F.ring) }) : (delete d[F.start], F.ring.unshift(_), d[F.start = M] = F) : d[M] = u[N] = { start: M, end: N, ring: [_, v] };
    }
  }
  function r(c) {
    return c[0] * 2 + c[1] * (e + 1) * 4;
  }
  function h(c, l, f) {
    c.forEach(function(d) {
      var u = d[0], p = d[1], w = u | 0, b = p | 0, y = dn(l[b * e + w]);
      u > 0 && u < e && w === u && (d[0] = Mi(u, dn(l[b * e + w - 1]), y, f)), p > 0 && p < t && b === p && (d[1] = Mi(p, dn(l[(b - 1) * e + w]), y, f));
    });
  }
  return s.contour = o, s.size = function(c) {
    if (!arguments.length) return [e, t];
    var l = Math.floor(c[0]), f = Math.floor(c[1]);
    if (!(l >= 0 && f >= 0)) throw new Error("invalid size");
    return e = l, t = f, s;
  }, s.thresholds = function(c) {
    return arguments.length ? (n = typeof c == "function" ? c : Array.isArray(c) ? vi(ha.call(c)) : vi(c), s) : n;
  }, s.smooth = function(c) {
    return arguments.length ? (i = c ? h : ya, s) : i === h;
  }, s;
}
function xa(e) {
  return isFinite(e) ? e : NaN;
}
function Wt(e, t) {
  return e == null ? !1 : +e >= t;
}
function dn(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function Mi(e, t, n, i) {
  const s = i - t, o = n - t, a = isFinite(s) || isFinite(o) ? s / o : Math.sign(s) / Math.sign(o);
  return isNaN(a) ? e : e + a - 0.5;
}
function Ea(e, t, n) {
  if (!Array.isArray(e[0]) && !(e[0] instanceof Float32Array) && !(e[0] instanceof Float64Array)) return e instanceof Float32Array ? e : new Float32Array(e);
  const s = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let a = 0; a < n; a++)
      s[o * n + a] = e[o][a];
  return s;
}
function Sa(e, t, n, i) {
  const s = (t - 1) * i + 1, o = (n - 1) * i + 1, a = new Float32Array(s * o);
  for (let r = 0; r < s; r++) {
    const h = r / i, c = Math.min(Math.floor(h), t - 2), l = h - c;
    for (let f = 0; f < o; f++) {
      const d = f / i, u = Math.min(Math.floor(d), n - 2), p = d - u;
      a[r * o + f] = e[c * n + u] * (1 - p) * (1 - l) + e[c * n + (u + 1)] * p * (1 - l) + e[(c + 1) * n + u] * (1 - p) * l + e[(c + 1) * n + (u + 1)] * p * l;
    }
  }
  return { field: a, nlat: s, nlon: o };
}
function Bn(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let s = 0; s < t; s++) {
    const o = [], a = n.length - 1;
    for (let r = 0; r < a; r++) {
      const [h, c] = n[r], [l, f] = n[r + 1];
      o.push([0.75 * h + 0.25 * l, 0.75 * c + 0.25 * f]), o.push([0.25 * h + 0.75 * l, 0.25 * c + 0.75 * f]);
    }
    i && o.push(o[0]), n = o;
  }
  return n;
}
function va(e, t, n) {
  if (Array.isArray(e)) return e;
  const i = n - t || 1, s = Math.max(2, e | 0);
  return Array.from({ length: s - 1 }, (o, a) => t + (a + 1) / s * i);
}
function We(e, t, n, {
  levels: i = 12,
  vmin: s = null,
  vmax: o = null,
  smoothFactor: a = 4,
  chaikin: r = 2
} = {}) {
  const h = e.length, c = t.length, l = Ea(n, c, h);
  let f = s, d = o;
  if (f == null || d == null) {
    f = 1 / 0, d = -1 / 0;
    for (let k = 0; k < l.length; k++) {
      const P = l[k];
      Number.isNaN(P) || (P < f && (f = P), P > d && (d = P));
    }
  }
  const u = d - f || 1, p = va(i, f, d), w = (e[h - 1] - e[0]) / (h - 1), b = h > 3 && Math.abs(w) > 1e-9 && e[0] + 360 - e[h - 1] <= Math.abs(w) * 1.5 + 1e-6, y = f - u, x = new Uint8Array(l.length), g = new Float32Array(l.length);
  for (let k = 0; k < l.length; k++) {
    const P = l[k];
    Number.isNaN(P) ? (x[k] = 1, g[k] = y) : g[k] = P;
  }
  let m = g, E = h;
  const _ = x;
  if (b) {
    m = new Float32Array(c * (h + 1));
    for (let k = 0; k < c; k++) {
      for (let P = 0; P < h; P++) m[k * (h + 1) + P] = g[k * h + P];
      m[k * (h + 1) + h] = g[k * h];
    }
    E = h + 1;
  }
  let v = m, M = E, N = c;
  a > 1 && ({ field: v, nlon: M, nlat: N } = Sa(m, c, E, a));
  const G = wa().size([M, N]).thresholds(p)(v).map((k) => ({ value: k.value, polygons: k.coordinates.flat() })), U = G.map((k) => ({
    value: k.value,
    polygons: r > 0 ? k.polygons.map((P) => Bn(P, r)) : k.polygons
  })), T = b ? 360 : e[h - 1] - e[0], R = t[c - 1] - t[0];
  return {
    minV: f,
    maxV: d,
    range: u,
    thresholds: p,
    cyclic: b,
    rings: U,
    rawRings: G,
    nanMask: _,
    nlon: h,
    nlat: c,
    wNlon: M,
    wNlat: N,
    toLonLat: (k, P) => [
      e[0] + k / (M - 1) * T,
      t[0] + P / (N - 1) * R
    ]
  };
}
function fs(e, t, n, i) {
  const o = (h, c) => h < 0.01 || h > c - 0.01, a = [];
  let r = [e[0]];
  for (let h = 0; h < e.length - 1; h++) {
    const [c, l] = e[h], [f, d] = e[h + 1], u = o(c, t) && o(f, t) && Math.abs(c - f) < 0.01, p = o(l, n) && o(d, n) && Math.abs(l - d) < 0.01;
    if (u || p) {
      r.length > 1 && a.push(r), r = [e[h + 1]];
      continue;
    }
    r.push(e[h + 1]);
  }
  return r.length > 1 && a.push(r), a;
}
const Gt = 1024, Ot = 512;
class Ma {
  constructor(t, n, i, s, o) {
    const {
      cmap: a = "viridis",
      alpha: r = 0.7,
      levels: h = null,
      // null = smooth (pcolormesh), integer = banded (contourf)
      vmin: c = null,
      vmax: l = null,
      zorder: f = 0
    } = s, d = Jt(a), u = h != null && h > 1 ? ka(t, n, i, { colorFn: d, alpha: r, levels: h, vmin: c, vmax: l }) : Ga(t, n, i, { colorFn: d, alpha: r, levels: null, vmin: c, vmax: l }), p = o * (1.003 + f * 2e-3);
    this.mesh = new L.Mesh(
      new L.SphereGeometry(p, 72, 36),
      new L.MeshBasicMaterial({ map: u, transparent: !0, depthWrite: !1 })
    ), this._texture = u;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function Ga(e, t, n, { colorFn: i, alpha: s, levels: o, vmin: a, vmax: r }) {
  const h = e.length, c = t.length, f = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array || n[0] instanceof Float64Array) ? (v, M) => n[v * h + M] : (v, M) => n[v][M];
  let d = a, u = r;
  if (d == null || u == null) {
    d = 1 / 0, u = -1 / 0;
    for (let v = 0; v < c; v++)
      for (let M = 0; M < h; M++) {
        const N = f(v, M);
        !isNaN(N) && N < d && (d = N), !isNaN(N) && N > u && (u = N);
      }
  }
  const p = u - d || 1, w = (e[h - 1] - e[0]) / (h - 1), b = h > 3 && Math.abs(w) > 1e-9 && e[0] + 360 - e[h - 1] <= Math.abs(w) * 1.5 + 1e-6, y = e[0];
  e[h - 1], Math.min(t[0], t[c - 1]), Math.max(t[0], t[c - 1]);
  const x = document.createElement("canvas");
  x.width = Gt, x.height = Ot;
  const g = x.getContext("2d"), m = g.createImageData(Gt, Ot), E = m.data, _ = Math.round(Math.max(0, Math.min(1, s)) * 255);
  for (let v = 0; v < Ot; v++)
    for (let M = 0; M < Gt; M++) {
      const N = -180 + (M + 0.5) / Gt * 360, F = 90 - (v + 0.5) / Ot * 180, G = (N - y) / w, U = (F - t[0]) / ((t[c - 1] - t[0]) / (c - 1));
      if (U < -1e-6 || U > c - 1 + 1e-6 || !b && (G < -1e-6 || G > h - 1 + 1e-6))
        continue;
      let T = G;
      b && (T = (G % h + h) % h);
      const R = Math.max(0, Math.floor(T)), S = Math.min(R + 1, h - 1), k = Math.max(0, Math.floor(U)), P = Math.min(k + 1, c - 1), C = T - R, I = U - k, A = f(k, R), D = f(k, S), V = f(P, R), Q = f(P, S), K = (v * Gt + M) * 4;
      if (isNaN(A) || isNaN(D) || isNaN(V) || isNaN(Q)) {
        E[K + 3] = 0;
        continue;
      }
      let tt = (A * (1 - C) * (1 - I) + D * C * (1 - I) + V * (1 - C) * I + Q * C * I - d) / p;
      const [ft, _t, vt] = i(Math.max(0, Math.min(1, tt)));
      E[K] = ft, E[K + 1] = _t, E[K + 2] = vt, E[K + 3] = _;
    }
  return g.putImageData(m, 0, 0), new L.CanvasTexture(x);
}
function ka(e, t, n, { colorFn: i, alpha: s, levels: o, vmin: a, vmax: r }) {
  const h = e.length, c = t.length, l = We(e, t, n, { levels: o, vmin: a, vmax: r }), { rings: f, thresholds: d, nanMask: u, cyclic: p, toLonLat: w } = l, b = d.length + 1, y = Math.max(t[0], t[c - 1]), x = Math.min(t[0], t[c - 1]), g = (v, M) => [
    (v + 180) / 360 * Gt,
    (90 - M) / 180 * Ot
  ], m = document.createElement("canvas");
  m.width = Gt, m.height = Ot;
  const E = m.getContext("2d");
  if (E.globalAlpha = Math.max(0, Math.min(1, s)), E.fillStyle = Gi(i(0)), p)
    E.fillRect(0, 0, Gt, Ot);
  else {
    const [v, M] = g(e[0], y), [N, F] = g(e[h - 1], x);
    E.fillRect(v, M, N - v, F - M);
  }
  const _ = (v) => {
    E.beginPath();
    for (const M of v) {
      for (let N = 0; N < M.length; N++) {
        const [F, G] = w(M[N][0], M[N][1]), [U, T] = g(F, G);
        N === 0 ? E.moveTo(U, T) : E.lineTo(U, T);
      }
      E.closePath();
    }
  };
  f.forEach((v, M) => {
    E.fillStyle = Gi(i((M + 1) / b));
    for (const N of [-Gt, 0, Gt])
      E.save(), E.translate(N, 0), _(v.polygons), E.fill("evenodd"), E.restore();
  }), E.globalAlpha = 1, E.globalCompositeOperation = "destination-out", E.beginPath();
  for (let v = 0; v < c - 1; v++)
    for (let M = 0; M < h - 1; M++) {
      if (!u[v * h + M]) continue;
      const [N, F] = g(e[M], Math.max(t[v], t[v + 1])), [G, U] = g(e[M + 1], Math.min(t[v], t[v + 1]));
      E.rect(N, F, G - N, U - F);
    }
  return E.fill(), E.globalCompositeOperation = "source-over", p && E.drawImage(m, 0, 0, 1, Ot, Gt - 1, 0, 1, Ot), new L.CanvasTexture(m);
}
function Gi([e, t, n]) {
  return `rgb(${e},${t},${n})`;
}
class _a {
  constructor(t, n, i, s, o) {
    const {
      levels: a = 8,
      cmap: r = null,
      color: h = "#ffffff",
      alpha: c = 0.9,
      vmin: l = null,
      vmax: f = null,
      zorder: d = 1,
      smoothFactor: u = 4,
      // bilinear upsample before contouring (1 = off)
      chaikin: p = 2,
      // corner-cutting iterations on output rings (0 = off)
      linewidth: w = 1
      // px; > 1 renders as screen-space fat lines
    } = s, b = o * (1.006 + d * 1e-3), y = We(t, n, i, {
      levels: a,
      vmin: l,
      vmax: f,
      smoothFactor: u,
      chaikin: p
    }), { minV: x, range: g, rawRings: m, cyclic: E, toLonLat: _ } = y, v = r ? Jt(r) : null, M = [], N = [];
    for (const F of m) {
      const G = (F.value - x) / g, [U, T, R] = v ? v(Math.max(0, Math.min(1, G))) : Fa(h), S = U / 255, k = T / 255, P = R / 255;
      for (const C of F.polygons)
        for (const I of fs(C, y.wNlon, y.wNlat)) {
          const A = p > 0 ? Bn(I, p) : I;
          for (let D = 0; D < A.length - 1; D++) {
            const [V, Q] = _(A[D][0], A[D][1]), [K, W] = _(A[D + 1][0], A[D + 1][1]);
            !E && Math.abs(K - V) > 180 || (M.push(...ki(Q, V, b), ...ki(W, K, b)), N.push(S, k, P, S, k, P));
          }
        }
    }
    if (w > 1) {
      const F = new Ln().setPositions(M);
      F.setColors(N);
      const G = new Vn({
        vertexColors: !0,
        transparent: c < 1,
        opacity: c,
        linewidth: w,
        dashed: !1
      });
      G.resolution.set(
        typeof window < "u" && window.innerWidth || 800,
        typeof window < "u" && window.innerHeight || 600
      ), this.mesh = new ss(F, G), this.mesh.computeLineDistances(), this._geo = F, this._mat = G;
    } else {
      const F = new L.BufferGeometry();
      F.setAttribute("position", new L.Float32BufferAttribute(M, 3)), F.setAttribute("color", new L.Float32BufferAttribute(N, 3)), this.mesh = new L.LineSegments(
        F,
        new L.LineBasicMaterial({ vertexColors: !0, transparent: c < 1, opacity: c })
      ), this._geo = F, this._mat = this.mesh.material;
    }
  }
  dispose() {
    this._geo.dispose(), this._mat.dispose();
  }
}
function Fa(e) {
  const t = new L.Color(e);
  return [Math.round(t.r * 255), Math.round(t.g * 255), Math.round(t.b * 255)];
}
function ki(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), s = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(s),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(s)
  ];
}
const jr = {
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers"
}, un = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", ds = {
  coastlines: `${un}/ne_110m_coastline.geojson`,
  borders: `${un}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${un}/ne_110m_rivers_lake_centerlines.geojson`,
  cities: "https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_populated_places.geojson"
}, Pt = 100, Na = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !0,
  autoRotateSpeed: 0.5
};
var lt, ut, ot, pt, Dt, we, xe, Vt, gt, zt, Sn, vn;
class Pr {
  constructor(t, n = {}) {
    Mt(this, zt);
    Mt(this, lt);
    Mt(this, ut);
    Mt(this, ot);
    Mt(this, pt);
    Mt(this, Dt, []);
    // { id, type, layer }
    Mt(this, we, []);
    Mt(this, xe, null);
    Mt(this, Vt, []);
    Mt(this, gt, null);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    window.getComputedStyle && getComputedStyle(i).position === "static" && (i.style.position = "relative"), Ft(this, gt, document.createElement("div")), Object.assign(j(this, gt).style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      overflow: "hidden",
      zIndex: "2"
    }), i.appendChild(j(this, gt));
    const s = { ...Na, ...n };
    Ft(this, ot, new L.WebGLRenderer({ antialias: !0 })), j(this, ot).setPixelRatio(window.devicePixelRatio), j(this, ot).setSize(i.clientWidth, i.clientHeight), i.appendChild(j(this, ot).domElement), Ft(this, lt, new L.Scene()), j(this, lt).background = new L.Color(s.background), Ft(this, ut, new L.PerspectiveCamera(50, i.clientWidth / i.clientHeight, 0.1, 5e4)), j(this, ut).position.z = Pt * 2.5, j(this, lt).add(new L.AmbientLight(16777215, 0.85));
    const o = new L.DirectionalLight(16777215, 0.6);
    o.position.set(300, 200, 300), j(this, lt).add(o);
    let a = s.globeTexture, r = s.bumpTexture;
    s.earthSurface === "satellite" ? (a = "https://unpkg.com/three-globe/example/img/earth-night.jpg", r = "https://unpkg.com/three-globe/example/img/earth-topology.png") : s.earthSurface === "shaded_relief" || s.earthSurface === "stock" ? (a = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", r = "https://unpkg.com/three-globe/example/img/earth-topology.png") : s.earthSurface === "outline" || s.earthSurface === "none" ? (a = "#0f172a", r = "none") : s.earthSurface && (s.earthSurface.startsWith("http") || s.earthSurface.startsWith("/") || s.earthSurface.startsWith(".")) && (a = s.earthSurface);
    const h = new L.TextureLoader(), c = new L.SphereGeometry(Pt, 72, 36), l = {
      specular: new L.Color(2236962),
      shininess: 8
    };
    a && a.startsWith("#") ? l.color = new L.Color(a) : a && a !== "none" ? (l.map = h.load(a), r && r !== "none" && (l.bumpMap = h.load(r), l.bumpScale = 0.5)) : l.color = new L.Color("#0b0f19");
    const f = new L.MeshPhongMaterial(l);
    j(this, lt).add(new L.Mesh(c, f)), Ft(this, pt, new Ks(j(this, ut), j(this, ot).domElement)), j(this, pt).autoRotate = s.autoRotate, j(this, pt).autoRotateSpeed = s.autoRotateSpeed, j(this, pt).enableDamping = !0, j(this, pt).dampingFactor = 0.05, j(this, pt).minDistance = Pt * 1.15, j(this, pt).maxDistance = Pt * 6, new ResizeObserver(() => {
      var w;
      const u = i.clientWidth, p = i.clientHeight;
      j(this, ut).aspect = u / p, j(this, ut).updateProjectionMatrix(), j(this, ot).setSize(u, p);
      for (const b of j(this, we))
        (w = b.material) != null && w.isLineMaterial && b.material.resolution.set(j(this, ot).domElement.width, j(this, ot).domElement.height);
    }).observe(i), le(this, zt, Sn).call(this);
  }
  // ── Camera ──────────────────────────────────────────────────────────────────
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    const s = (90 - t) * (Math.PI / 180), o = (n + 180) * (Math.PI / 180), a = Pt * i;
    return j(this, ut).position.set(
      -a * Math.sin(s) * Math.cos(o),
      a * Math.cos(s),
      a * Math.sin(s) * Math.sin(o)
    ), j(this, ut).lookAt(0, 0, 0), j(this, pt).update(), this;
  }
  setAutoRotate(t) {
    return j(this, pt).autoRotate = t, this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  /**
   * Smooth gradient field — equivalent to ax.pcolormesh() in cartopy.
   * lons: 1D array  [-180 … 180]
   * lats: 1D array  [90 … -90] or [-90 … 90]
   * field: 2D array field[j][i] or flat TypedArray (row-major, lat-major)
   */
  pcolormesh(t, n, i, s = {}) {
    return le(this, zt, vn).call(this, "pcolormesh", t, n, i, { ...s, levels: null });
  }
  /**
   * Discrete banded contour fill — equivalent to ax.contourf() in cartopy.
   * Same signature as pcolormesh; options.levels controls number of bands (default 12).
   */
  contourf(t, n, i, s = {}) {
    const o = s.levels ?? 12;
    return le(this, zt, vn).call(this, "contourf", t, n, i, { ...s, levels: o });
  }
  /**
   * Contour isolines — equivalent to ax.contour() in cartopy.
   * options.levels: number of levels or explicit threshold array (default 8)
   * options.cmap:   colormap for level colors (overrides options.color)
   * options.color:  single color for all lines (default '#ffffff')
   */
  contour(t, n, i, s = {}) {
    const o = new _a(t, n, i, s, Pt);
    j(this, lt).add(o.mesh);
    const a = `contour_${Date.now()}`;
    return j(this, Dt).push({ id: a, type: "contour", layer: o }), a;
  }
  // ── Feature lines ────────────────────────────────────────────────────────────
  /**
   * Add a geographic feature (coastlines, borders).
   * Equivalent to ax.add_feature(cartopy.feature.COASTLINES).
   *
   * options.color    stroke color
   * options.linewidth stroke width in pixels — values > 1 render as
   *                   screen-space "fat" lines (WebGL ignores width on thin lines)
   * options.opacity  0..1 (default 0.7)
   * options.altitude height above the globe surface as a fraction of the
   *                   radius (default 0.005)
   */
  addFeature(t, n = {}) {
    const {
      color: i = "#ffffff",
      linewidth: s = 0.6,
      opacity: o = 0.7,
      altitude: a = 5e-3,
      url: r = null
    } = n, h = r ?? ds[t];
    return h ? (fetch(h).then((c) => c.json()).then((c) => {
      if (c.features && c.features.length > 0 && c.features[0].geometry && c.features[0].geometry.type === "Point") {
        c.features.forEach((d) => {
          const u = d.properties.NAME || d.properties.name || d.properties.NAMEASCII;
          if (!u) return;
          const [p, w] = d.geometry.coordinates, b = Mn(w, p, Pt * (1 + a)), y = new L.Vector3(...b), x = document.createElement("div");
          x.textContent = u, Object.assign(x.style, {
            position: "absolute",
            color: i,
            opacity: o,
            fontFamily: "system-ui, sans-serif",
            fontSize: "10px",
            fontWeight: "bold",
            pointerEvents: "none",
            transform: "translate(-50%, -100%)",
            whiteSpace: "nowrap",
            textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
            display: "none"
          }), j(this, gt).appendChild(x), j(this, Vt).push({ pos3d: y, el: x, name: u });
        });
        return;
      }
      const l = ja(c, Pt * (1 + a));
      let f;
      if (s > 1) {
        const d = new Ln().setPositions(l), u = new Vn({
          color: new L.Color(i),
          transparent: o < 1,
          opacity: o,
          linewidth: s,
          // pixels (worldUnits: false)
          dashed: !1
        });
        u.resolution.set(j(this, ot).domElement.width, j(this, ot).domElement.height), f = new ss(d, u), f.computeLineDistances();
      } else {
        const d = new L.BufferGeometry();
        d.setAttribute("position", new L.Float32BufferAttribute(l, 3));
        const u = new L.LineBasicMaterial({
          color: i,
          opacity: o,
          transparent: o < 1,
          depthWrite: !1
        });
        f = new L.LineSegments(d, u);
      }
      f.renderOrder = 10, f.frustumCulled = !1, j(this, lt).add(f), j(this, we).push(f);
    }).catch((c) => console.warn("terraplot: failed to load feature", t, c)), this) : (console.warn(`terraplot: unknown feature "${t}"`), this);
  }
  // ── Animation ────────────────────────────────────────────────────────────────
  /**
   * Animate through an array of field frames — for S2S lead-time steps.
   *
   * frames: array of { lons, lats, field } objects
   *         OR compact format { lons, lats, frames: [{ field, coord_value }] }
   *         (the compact format is what pyterraplot.frames_compact() produces)
   *
   * options.type:         layer type to use — 'pcolormesh' | 'contourf' (default 'pcolormesh')
   * options.interval:     ms between frames (default 600)
   * options.loop:         loop back to start (default true)
   * options.layerOptions: passed to the plot call
   * options.onFrame:      callback(frameIndex, frameData) fired each step
   *
   * Returns { play, pause, stop, seek(i), frame }
   */
  animate(t, n = {}) {
    const {
      type: i = "pcolormesh",
      interval: s = 600,
      loop: o = !0,
      layerOptions: a = {},
      onFrame: r = null
    } = n;
    let h, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, h = t.frames) : h = t;
    let f = 0, d = !1, u = null;
    const p = (m) => {
      const E = h[m], _ = c ?? E.lons, v = l ?? E.lats;
      this.clear(i), this[i](_, v, E.field, a), r == null || r(m, E);
    }, w = () => {
      p(f), f = (f + 1) % h.length, !o && f === 0 && y();
    }, b = () => {
      d || (d = !0, w(), u = setInterval(w, s));
    }, y = () => {
      d = !1, clearInterval(u);
    }, x = () => {
      y(), f = 0, this.clear(i);
    }, g = (m) => {
      f = Math.max(0, Math.min(h.length - 1, m)), p(f);
    };
    return b(), { play: b, pause: y, stop: x, seek: g, get frame() {
      return f;
    } };
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  /** Remove all layers of a given type ('pcolormesh', 'contourf', 'contour') or by id. */
  clear(t) {
    return Ft(this, Dt, j(this, Dt).filter(({ id: n, type: i, layer: s }) => n === t || i === t ? (j(this, lt).remove(s.mesh), s.dispose(), !1) : !0)), this;
  }
  clearAll() {
    for (const { layer: t } of j(this, Dt))
      j(this, lt).remove(t.mesh), t.dispose();
    return Ft(this, Dt, []), j(this, gt) && j(this, gt).replaceChildren(), Ft(this, Vt, []), this;
  }
  dispose() {
    cancelAnimationFrame(j(this, xe)), this.clearAll(), j(this, ot).dispose(), j(this, gt) && j(this, gt).parentNode && j(this, gt).parentNode.removeChild(j(this, gt));
  }
  // Expose for advanced Three.js usage
  get scene() {
    return j(this, lt);
  }
  get camera() {
    return j(this, ut);
  }
  get controls() {
    return j(this, pt);
  }
  get globeRadius() {
    return Pt;
  }
}
lt = new WeakMap(), ut = new WeakMap(), ot = new WeakMap(), pt = new WeakMap(), Dt = new WeakMap(), we = new WeakMap(), xe = new WeakMap(), Vt = new WeakMap(), gt = new WeakMap(), zt = new WeakSet(), Sn = function() {
  if (Ft(this, xe, requestAnimationFrame(() => le(this, zt, Sn).call(this))), j(this, pt).update(), j(this, Vt).length > 0) {
    const t = j(this, ot).domElement.clientWidth, n = j(this, ot).domElement.clientHeight;
    j(this, Vt).forEach((i) => {
      if (i.pos3d.dot(j(this, ut).position) > 0) {
        const o = i.pos3d.clone().project(j(this, ut)), a = (o.x * 0.5 + 0.5) * t, r = (-o.y * 0.5 + 0.5) * n;
        i.el.style.left = `${a}px`, i.el.style.top = `${r}px`, i.el.style.display = "block";
      } else
        i.el.style.display = "none";
    });
  }
  j(this, ot).render(j(this, lt), j(this, ut));
}, vn = function(t, n, i, s, o) {
  const a = new Ma(n, i, s, o, Pt);
  j(this, lt).add(a.mesh);
  const r = `${t}_${Date.now()}`;
  return j(this, Dt).push({ id: r, type: t, layer: a }), r;
};
function Mn(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), s = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(s),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(s)
  ];
}
function ja(e, t) {
  const n = [], i = (o) => {
    for (let a = 0; a < o.length - 1; a++) {
      const [r, h] = o[a], [c, l] = o[a + 1];
      n.push(...Mn(h, r, t)), n.push(...Mn(l, c, t));
    }
  }, s = (o) => {
    o && (o.type === "Polygon" ? o.coordinates.forEach(i) : o.type === "MultiPolygon" ? o.coordinates.forEach((a) => a.forEach(i)) : o.type === "LineString" ? i(o.coordinates) : o.type === "MultiLineString" && o.coordinates.forEach(i));
  };
  return e.type === "FeatureCollection" ? e.features.forEach((o) => s(o.geometry)) : e.type === "Feature" ? s(e.geometry) : s(e), n;
}
var J = 1e-6, Z = Math.PI, $ = Z / 2, _i = Z / 4, bt = Z * 2, ht = 180 / Z, X = Z / 180, q = Math.abs, ve = Math.atan, Yt = Math.atan2, z = Math.cos, Pe = Math.ceil, Pa = Math.exp, Gn = Math.log, pn = Math.pow, Y = Math.sin, Zt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, Et = Math.sqrt, us = Math.tan;
function Ra(e) {
  return e > 1 ? 0 : e < -1 ? Z : Math.acos(e);
}
function Ut(e) {
  return e > 1 ? $ : e < -1 ? -$ : Math.asin(e);
}
function xt() {
}
function Le(e, t) {
  e && Ni.hasOwnProperty(e.type) && Ni[e.type](e, t);
}
var Fi = {
  Feature: function(e, t) {
    Le(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, s = n.length; ++i < s; ) Le(n[i].geometry, t);
  }
}, Ni = {
  Sphere: function(e, t) {
    t.sphere();
  },
  Point: function(e, t) {
    e = e.coordinates, t.point(e[0], e[1], e[2]);
  },
  MultiPoint: function(e, t) {
    for (var n = e.coordinates, i = -1, s = n.length; ++i < s; ) e = n[i], t.point(e[0], e[1], e[2]);
  },
  LineString: function(e, t) {
    kn(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, s = n.length; ++i < s; ) kn(n[i], t, 0);
  },
  Polygon: function(e, t) {
    ji(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, s = n.length; ++i < s; ) ji(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, s = n.length; ++i < s; ) Le(n[i], t);
  }
};
function kn(e, t, n) {
  var i = -1, s = e.length - n, o;
  for (t.lineStart(); ++i < s; ) o = e[i], t.point(o[0], o[1], o[2]);
  t.lineEnd();
}
function ji(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) kn(e[n], t, 1);
  t.polygonEnd();
}
function te(e, t) {
  e && Fi.hasOwnProperty(e.type) ? Fi[e.type](e, t) : Le(e, t);
}
function _n(e) {
  return [Yt(e[1], e[0]), Ut(e[2])];
}
function re(e) {
  var t = e[0], n = e[1], i = z(n);
  return [i * z(t), i * Y(t), Y(n)];
}
function Re(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Ve(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function mn(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function Te(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function Fn(e) {
  var t = Et(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function Nn(e, t) {
  function n(i, s) {
    return i = e(i, s), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, s) {
    return i = t.invert(i, s), i && e.invert(i[0], i[1]);
  }), n;
}
function jn(e, t) {
  return q(e) > Z && (e -= Math.round(e / bt) * bt), [e, t];
}
jn.invert = jn;
function ps(e, t, n) {
  return (e %= bt) ? t || n ? Nn(Ri(e), Ti(t, n)) : Ri(e) : t || n ? Ti(t, n) : jn;
}
function Pi(e) {
  return function(t, n) {
    return t += e, q(t) > Z && (t -= Math.round(t / bt) * bt), [t, n];
  };
}
function Ri(e) {
  var t = Pi(e);
  return t.invert = Pi(-e), t;
}
function Ti(e, t) {
  var n = z(e), i = Y(e), s = z(t), o = Y(t);
  function a(r, h) {
    var c = z(h), l = z(r) * c, f = Y(r) * c, d = Y(h), u = d * n + l * i;
    return [
      Yt(f * s - u * o, l * n - d * i),
      Ut(u * s + f * o)
    ];
  }
  return a.invert = function(r, h) {
    var c = z(h), l = z(r) * c, f = Y(r) * c, d = Y(h), u = d * s - f * o;
    return [
      Yt(f * s + d * o, l * n + u * i),
      Ut(u * n - l * i)
    ];
  }, a;
}
function Ta(e) {
  e = ps(e[0] * X, e[1] * X, e.length > 2 ? e[2] * X : 0);
  function t(n) {
    return n = e(n[0] * X, n[1] * X), n[0] *= ht, n[1] *= ht, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * X, n[1] * X), n[0] *= ht, n[1] *= ht, n;
  }, t;
}
function Ca(e, t, n, i, s, o) {
  if (n) {
    var a = z(t), r = Y(t), h = i * n;
    s == null ? (s = t + i * bt, o = t - h / 2) : (s = Ci(a, s), o = Ci(a, o), (i > 0 ? s < o : s > o) && (s += i * bt));
    for (var c, l = s; i > 0 ? l > o : l < o; l -= h)
      c = _n([a, -r * z(l), -r * Y(l)]), e.point(c[0], c[1]);
  }
}
function Ci(e, t) {
  t = re(t), t[0] -= e, Fn(t);
  var n = Ra(-t[1]);
  return ((-t[2] < 0 ? -n : n) + bt - J) % bt;
}
function ms() {
  var e = [], t;
  return {
    point: function(n, i, s) {
      t.push([n, i, s]);
    },
    lineStart: function() {
      e.push(t = []);
    },
    lineEnd: xt,
    rejoin: function() {
      e.length > 1 && e.push(e.pop().concat(e.shift()));
    },
    result: function() {
      var n = e;
      return e = [], t = null, n;
    }
  };
}
function He(e, t) {
  return q(e[0] - t[0]) < J && q(e[1] - t[1]) < J;
}
function Ce(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function gs(e, t, n, i, s) {
  var o = [], a = [], r, h;
  if (e.forEach(function(p) {
    if (!((w = p.length - 1) <= 0)) {
      var w, b = p[0], y = p[w], x;
      if (He(b, y)) {
        if (!b[2] && !y[2]) {
          for (s.lineStart(), r = 0; r < w; ++r) s.point((b = p[r])[0], b[1]);
          s.lineEnd();
          return;
        }
        y[0] += 2 * J;
      }
      o.push(x = new Ce(b, p, null, !0)), a.push(x.o = new Ce(b, null, x, !1)), o.push(x = new Ce(y, p, null, !1)), a.push(x.o = new Ce(y, null, x, !0));
    }
  }), !!o.length) {
    for (a.sort(t), Ii(o), Ii(a), r = 0, h = a.length; r < h; ++r)
      a[r].e = n = !n;
    for (var c = o[0], l, f; ; ) {
      for (var d = c, u = !0; d.v; ) if ((d = d.n) === c) return;
      l = d.z, s.lineStart();
      do {
        if (d.v = d.o.v = !0, d.e) {
          if (u)
            for (r = 0, h = l.length; r < h; ++r) s.point((f = l[r])[0], f[1]);
          else
            i(d.x, d.n.x, 1, s);
          d = d.n;
        } else {
          if (u)
            for (l = d.p.z, r = l.length - 1; r >= 0; --r) s.point((f = l[r])[0], f[1]);
          else
            i(d.x, d.p.x, -1, s);
          d = d.p;
        }
        d = d.o, l = d.z, u = !u;
      } while (!d.v);
      s.lineEnd();
    }
  }
}
function Ii(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], s; ++n < t; )
      i.n = s = e[n], s.p = i, i = s;
    i.n = s = e[0], s.p = i;
  }
}
function gn(e) {
  return q(e[0]) <= Z ? e[0] : Zt(e[0]) * ((q(e[0]) + Z) % bt - Z);
}
function Ia(e, t) {
  var n = gn(t), i = t[1], s = Y(i), o = [Y(n), -z(n), 0], a = 0, r = 0, h = new Bt();
  s === 1 ? i = $ + J : s === -1 && (i = -$ - J);
  for (var c = 0, l = e.length; c < l; ++c)
    if (d = (f = e[c]).length)
      for (var f, d, u = f[d - 1], p = gn(u), w = u[1] / 2 + _i, b = Y(w), y = z(w), x = 0; x < d; ++x, p = m, b = _, y = v, u = g) {
        var g = f[x], m = gn(g), E = g[1] / 2 + _i, _ = Y(E), v = z(E), M = m - p, N = M >= 0 ? 1 : -1, F = N * M, G = F > Z, U = b * _;
        if (h.add(Yt(U * N * Y(F), y * v + U * z(F))), a += G ? M + N * bt : M, G ^ p >= n ^ m >= n) {
          var T = Ve(re(u), re(g));
          Fn(T);
          var R = Ve(o, T);
          Fn(R);
          var S = (G ^ M >= 0 ? -1 : 1) * Ut(R[2]);
          (i > S || i === S && (T[0] || T[1])) && (r += G ^ M >= 0 ? 1 : -1);
        }
      }
  return (a < -J || a < J && h < -1e-12) ^ r & 1;
}
function bs(e, t, n, i) {
  return function(s) {
    var o = t(s), a = ms(), r = t(a), h = !1, c, l, f, d = {
      point: u,
      lineStart: w,
      lineEnd: b,
      polygonStart: function() {
        d.point = y, d.lineStart = x, d.lineEnd = g, l = [], c = [];
      },
      polygonEnd: function() {
        d.point = u, d.lineStart = w, d.lineEnd = b, l = hs(l);
        var m = Ia(c, i);
        l.length ? (h || (s.polygonStart(), h = !0), gs(l, Aa, m, n, s)) : m && (h || (s.polygonStart(), h = !0), s.lineStart(), n(null, null, 1, s), s.lineEnd()), h && (s.polygonEnd(), h = !1), l = c = null;
      },
      sphere: function() {
        s.polygonStart(), s.lineStart(), n(null, null, 1, s), s.lineEnd(), s.polygonEnd();
      }
    };
    function u(m, E) {
      e(m, E) && s.point(m, E);
    }
    function p(m, E) {
      o.point(m, E);
    }
    function w() {
      d.point = p, o.lineStart();
    }
    function b() {
      d.point = u, o.lineEnd();
    }
    function y(m, E) {
      f.push([m, E]), r.point(m, E);
    }
    function x() {
      r.lineStart(), f = [];
    }
    function g() {
      y(f[0][0], f[0][1]), r.lineEnd();
      var m = r.clean(), E = a.result(), _, v = E.length, M, N, F;
      if (f.pop(), c.push(f), f = null, !!v) {
        if (m & 1) {
          if (N = E[0], (M = N.length - 1) > 0) {
            for (h || (s.polygonStart(), h = !0), s.lineStart(), _ = 0; _ < M; ++_) s.point((F = N[_])[0], F[1]);
            s.lineEnd();
          }
          return;
        }
        v > 1 && m & 2 && E.push(E.pop().concat(E.shift())), l.push(E.filter(Ua));
      }
    }
    return d;
  };
}
function Ua(e) {
  return e.length > 1;
}
function Aa(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - $ - J : $ - e[1]) - ((t = t.x)[0] < 0 ? t[1] - $ - J : $ - t[1]);
}
const Ui = bs(
  function() {
    return !0;
  },
  Da,
  Ha,
  [-Z, -$]
);
function Da(e) {
  var t = NaN, n = NaN, i = NaN, s;
  return {
    lineStart: function() {
      e.lineStart(), s = 1;
    },
    point: function(o, a) {
      var r = o > 0 ? Z : -Z, h = q(o - t);
      q(h - Z) < J ? (e.point(t, n = (n + a) / 2 > 0 ? $ : -$), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(r, n), e.point(o, n), s = 0) : i !== r && h >= Z && (q(t - i) < J && (t -= i * J), q(o - r) < J && (o -= r * J), n = Oa(t, n, o, a), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(r, n), s = 0), e.point(t = o, n = a), i = r;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - s;
    }
  };
}
function Oa(e, t, n, i) {
  var s, o, a = Y(e - n);
  return q(a) > J ? ve((Y(t) * (o = z(i)) * Y(n) - Y(i) * (s = z(t)) * Y(e)) / (s * o * a)) : (t + i) / 2;
}
function Ha(e, t, n, i) {
  var s;
  if (e == null)
    s = n * $, i.point(-Z, s), i.point(0, s), i.point(Z, s), i.point(Z, 0), i.point(Z, -s), i.point(0, -s), i.point(-Z, -s), i.point(-Z, 0), i.point(-Z, s);
  else if (q(e[0] - t[0]) > J) {
    var o = e[0] < t[0] ? Z : -Z;
    s = n * o / 2, i.point(-o, s), i.point(0, s), i.point(o, s);
  } else
    i.point(t[0], t[1]);
}
function Ja(e) {
  var t = z(e), n = 2 * X, i = t > 0, s = q(t) > J;
  function o(l, f, d, u) {
    Ca(u, e, n, d, l, f);
  }
  function a(l, f) {
    return z(l) * z(f) > t;
  }
  function r(l) {
    var f, d, u, p, w;
    return {
      lineStart: function() {
        p = u = !1, w = 1;
      },
      point: function(b, y) {
        var x = [b, y], g, m = a(b, y), E = i ? m ? 0 : c(b, y) : m ? c(b + (b < 0 ? Z : -Z), y) : 0;
        if (!f && (p = u = m) && l.lineStart(), m !== u && (g = h(f, x), (!g || He(f, g) || He(x, g)) && (x[2] = 1)), m !== u)
          w = 0, m ? (l.lineStart(), g = h(x, f), l.point(g[0], g[1])) : (g = h(f, x), l.point(g[0], g[1], 2), l.lineEnd()), f = g;
        else if (s && f && i ^ m) {
          var _;
          !(E & d) && (_ = h(x, f, !0)) && (w = 0, i ? (l.lineStart(), l.point(_[0][0], _[0][1]), l.point(_[1][0], _[1][1]), l.lineEnd()) : (l.point(_[1][0], _[1][1]), l.lineEnd(), l.lineStart(), l.point(_[0][0], _[0][1], 3)));
        }
        m && (!f || !He(f, x)) && l.point(x[0], x[1]), f = x, u = m, d = E;
      },
      lineEnd: function() {
        u && l.lineEnd(), f = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return w | (p && u) << 1;
      }
    };
  }
  function h(l, f, d) {
    var u = re(l), p = re(f), w = [1, 0, 0], b = Ve(u, p), y = Re(b, b), x = b[0], g = y - x * x;
    if (!g) return !d && l;
    var m = t * y / g, E = -t * x / g, _ = Ve(w, b), v = Te(w, m), M = Te(b, E);
    mn(v, M);
    var N = _, F = Re(v, N), G = Re(N, N), U = F * F - G * (Re(v, v) - 1);
    if (!(U < 0)) {
      var T = Et(U), R = Te(N, (-F - T) / G);
      if (mn(R, v), R = _n(R), !d) return R;
      var S = l[0], k = f[0], P = l[1], C = f[1], I;
      k < S && (I = S, S = k, k = I);
      var A = k - S, D = q(A - Z) < J, V = D || A < J;
      if (!D && C < P && (I = P, P = C, C = I), V ? D ? P + C > 0 ^ R[1] < (q(R[0] - S) < J ? P : C) : P <= R[1] && R[1] <= C : A > Z ^ (S <= R[0] && R[0] <= k)) {
        var Q = Te(N, (-F + T) / G);
        return mn(Q, v), [R, _n(Q)];
      }
    }
  }
  function c(l, f) {
    var d = i ? e : Z - e, u = 0;
    return l < -d ? u |= 1 : l > d && (u |= 2), f < -d ? u |= 4 : f > d && (u |= 8), u;
  }
  return bs(a, r, o, i ? [0, -e] : [-Z, e - Z]);
}
function Za(e, t, n, i, s, o) {
  var a = e[0], r = e[1], h = t[0], c = t[1], l = 0, f = 1, d = h - a, u = c - r, p;
  if (p = n - a, !(!d && p > 0)) {
    if (p /= d, d < 0) {
      if (p < l) return;
      p < f && (f = p);
    } else if (d > 0) {
      if (p > f) return;
      p > l && (l = p);
    }
    if (p = s - a, !(!d && p < 0)) {
      if (p /= d, d < 0) {
        if (p > f) return;
        p > l && (l = p);
      } else if (d > 0) {
        if (p < l) return;
        p < f && (f = p);
      }
      if (p = i - r, !(!u && p > 0)) {
        if (p /= u, u < 0) {
          if (p < l) return;
          p < f && (f = p);
        } else if (u > 0) {
          if (p > f) return;
          p > l && (l = p);
        }
        if (p = o - r, !(!u && p < 0)) {
          if (p /= u, u < 0) {
            if (p > f) return;
            p > l && (l = p);
          } else if (u > 0) {
            if (p < l) return;
            p < f && (f = p);
          }
          return l > 0 && (e[0] = a + l * d, e[1] = r + l * u), f < 1 && (t[0] = a + f * d, t[1] = r + f * u), !0;
        }
      }
    }
  }
}
var he = 1e9, Ie = -he;
function Ya(e, t, n, i) {
  function s(c, l) {
    return e <= c && c <= n && t <= l && l <= i;
  }
  function o(c, l, f, d) {
    var u = 0, p = 0;
    if (c == null || (u = a(c, f)) !== (p = a(l, f)) || h(c, l) < 0 ^ f > 0)
      do
        d.point(u === 0 || u === 3 ? e : n, u > 1 ? i : t);
      while ((u = (u + f + 4) % 4) !== p);
    else
      d.point(l[0], l[1]);
  }
  function a(c, l) {
    return q(c[0] - e) < J ? l > 0 ? 0 : 3 : q(c[0] - n) < J ? l > 0 ? 2 : 1 : q(c[1] - t) < J ? l > 0 ? 1 : 0 : l > 0 ? 3 : 2;
  }
  function r(c, l) {
    return h(c.x, l.x);
  }
  function h(c, l) {
    var f = a(c, 1), d = a(l, 1);
    return f !== d ? f - d : f === 0 ? l[1] - c[1] : f === 1 ? c[0] - l[0] : f === 2 ? c[1] - l[1] : l[0] - c[0];
  }
  return function(c) {
    var l = c, f = ms(), d, u, p, w, b, y, x, g, m, E, _, v = {
      point: M,
      lineStart: U,
      lineEnd: T,
      polygonStart: F,
      polygonEnd: G
    };
    function M(S, k) {
      s(S, k) && l.point(S, k);
    }
    function N() {
      for (var S = 0, k = 0, P = u.length; k < P; ++k)
        for (var C = u[k], I = 1, A = C.length, D = C[0], V, Q, K = D[0], W = D[1]; I < A; ++I)
          V = K, Q = W, D = C[I], K = D[0], W = D[1], Q <= i ? W > i && (K - V) * (i - Q) > (W - Q) * (e - V) && ++S : W <= i && (K - V) * (i - Q) < (W - Q) * (e - V) && --S;
      return S;
    }
    function F() {
      l = f, d = [], u = [], _ = !0;
    }
    function G() {
      var S = N(), k = _ && S, P = (d = hs(d)).length;
      (k || P) && (c.polygonStart(), k && (c.lineStart(), o(null, null, 1, c), c.lineEnd()), P && gs(d, r, S, o, c), c.polygonEnd()), l = c, d = u = p = null;
    }
    function U() {
      v.point = R, u && u.push(p = []), E = !0, m = !1, x = g = NaN;
    }
    function T() {
      d && (R(w, b), y && m && f.rejoin(), d.push(f.result())), v.point = M, m && l.lineEnd();
    }
    function R(S, k) {
      var P = s(S, k);
      if (u && p.push([S, k]), E)
        w = S, b = k, y = P, E = !1, P && (l.lineStart(), l.point(S, k));
      else if (P && m) l.point(S, k);
      else {
        var C = [x = Math.max(Ie, Math.min(he, x)), g = Math.max(Ie, Math.min(he, g))], I = [S = Math.max(Ie, Math.min(he, S)), k = Math.max(Ie, Math.min(he, k))];
        Za(C, I, e, t, n, i) ? (m || (l.lineStart(), l.point(C[0], C[1])), l.point(I[0], I[1]), P || l.lineEnd(), _ = !1) : P && (l.lineStart(), l.point(S, k), _ = !1);
      }
      x = S, g = k, m = P;
    }
    return v;
  };
}
function Ai(e, t, n) {
  var i = ie(e, t - J, n).concat(t);
  return function(s) {
    return i.map(function(o) {
      return [s, o];
    });
  };
}
function Di(e, t, n) {
  var i = ie(e, t - J, n).concat(t);
  return function(s) {
    return i.map(function(o) {
      return [o, s];
    });
  };
}
function Oi() {
  var e, t, n, i, s, o, a, r, h = 10, c = h, l = 90, f = 360, d, u, p, w, b = 2.5;
  function y() {
    return { type: "MultiLineString", coordinates: x() };
  }
  function x() {
    return ie(Pe(i / l) * l, n, l).map(p).concat(ie(Pe(r / f) * f, a, f).map(w)).concat(ie(Pe(t / h) * h, e, h).filter(function(g) {
      return q(g % l) > J;
    }).map(d)).concat(ie(Pe(o / c) * c, s, c).filter(function(g) {
      return q(g % f) > J;
    }).map(u));
  }
  return y.lines = function() {
    return x().map(function(g) {
      return { type: "LineString", coordinates: g };
    });
  }, y.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        p(i).concat(
          w(a).slice(1),
          p(n).reverse().slice(1),
          w(r).reverse().slice(1)
        )
      ]
    };
  }, y.extent = function(g) {
    return arguments.length ? y.extentMajor(g).extentMinor(g) : y.extentMinor();
  }, y.extentMajor = function(g) {
    return arguments.length ? (i = +g[0][0], n = +g[1][0], r = +g[0][1], a = +g[1][1], i > n && (g = i, i = n, n = g), r > a && (g = r, r = a, a = g), y.precision(b)) : [[i, r], [n, a]];
  }, y.extentMinor = function(g) {
    return arguments.length ? (t = +g[0][0], e = +g[1][0], o = +g[0][1], s = +g[1][1], t > e && (g = t, t = e, e = g), o > s && (g = o, o = s, s = g), y.precision(b)) : [[t, o], [e, s]];
  }, y.step = function(g) {
    return arguments.length ? y.stepMajor(g).stepMinor(g) : y.stepMinor();
  }, y.stepMajor = function(g) {
    return arguments.length ? (l = +g[0], f = +g[1], y) : [l, f];
  }, y.stepMinor = function(g) {
    return arguments.length ? (h = +g[0], c = +g[1], y) : [h, c];
  }, y.precision = function(g) {
    return arguments.length ? (b = +g, d = Ai(o, s, 90), u = Di(t, e, b), p = Ai(r, a, 90), w = Di(i, n, b), y) : b;
  }, y.extentMajor([[-180, -90 + J], [180, 90 - J]]).extentMinor([[-180, -80 - J], [180, 80 + J]]);
}
const Pn = (e) => e;
var bn = new Bt(), Rn = new Bt(), ys, ws, Tn, Cn, Ht = {
  point: xt,
  lineStart: xt,
  lineEnd: xt,
  polygonStart: function() {
    Ht.lineStart = za, Ht.lineEnd = La;
  },
  polygonEnd: function() {
    Ht.lineStart = Ht.lineEnd = Ht.point = xt, bn.add(q(Rn)), Rn = new Bt();
  },
  result: function() {
    var e = bn / 2;
    return bn = new Bt(), e;
  }
};
function za() {
  Ht.point = Wa;
}
function Wa(e, t) {
  Ht.point = xs, ys = Tn = e, ws = Cn = t;
}
function xs(e, t) {
  Rn.add(Cn * e - Tn * t), Tn = e, Cn = t;
}
function La() {
  xs(ys, ws);
}
var ce = 1 / 0, Ke = ce, be = -ce, qe = be, Be = {
  point: Va,
  lineStart: xt,
  lineEnd: xt,
  polygonStart: xt,
  polygonEnd: xt,
  result: function() {
    var e = [[ce, Ke], [be, qe]];
    return be = qe = -(Ke = ce = 1 / 0), e;
  }
};
function Va(e, t) {
  e < ce && (ce = e), e > be && (be = e), t < Ke && (Ke = t), t > qe && (qe = t);
}
var In = 0, Un = 0, fe = 0, Qe = 0, Xe = 0, se = 0, An = 0, Dn = 0, de = 0, Es, Ss, Tt, Ct, wt = {
  point: Qt,
  lineStart: Hi,
  lineEnd: Ji,
  polygonStart: function() {
    wt.lineStart = Ba, wt.lineEnd = Qa;
  },
  polygonEnd: function() {
    wt.point = Qt, wt.lineStart = Hi, wt.lineEnd = Ji;
  },
  result: function() {
    var e = de ? [An / de, Dn / de] : se ? [Qe / se, Xe / se] : fe ? [In / fe, Un / fe] : [NaN, NaN];
    return In = Un = fe = Qe = Xe = se = An = Dn = de = 0, e;
  }
};
function Qt(e, t) {
  In += e, Un += t, ++fe;
}
function Hi() {
  wt.point = Ka;
}
function Ka(e, t) {
  wt.point = qa, Qt(Tt = e, Ct = t);
}
function qa(e, t) {
  var n = e - Tt, i = t - Ct, s = Et(n * n + i * i);
  Qe += s * (Tt + e) / 2, Xe += s * (Ct + t) / 2, se += s, Qt(Tt = e, Ct = t);
}
function Ji() {
  wt.point = Qt;
}
function Ba() {
  wt.point = Xa;
}
function Qa() {
  vs(Es, Ss);
}
function Xa(e, t) {
  wt.point = vs, Qt(Es = Tt = e, Ss = Ct = t);
}
function vs(e, t) {
  var n = e - Tt, i = t - Ct, s = Et(n * n + i * i);
  Qe += s * (Tt + e) / 2, Xe += s * (Ct + t) / 2, se += s, s = Ct * e - Tt * t, An += s * (Tt + e), Dn += s * (Ct + t), de += s * 3, Qt(Tt = e, Ct = t);
}
function Ms(e) {
  this._context = e;
}
Ms.prototype = {
  _radius: 4.5,
  pointRadius: function(e) {
    return this._radius = e, this;
  },
  polygonStart: function() {
    this._line = 0;
  },
  polygonEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    this._line === 0 && this._context.closePath(), this._point = NaN;
  },
  point: function(e, t) {
    switch (this._point) {
      case 0: {
        this._context.moveTo(e, t), this._point = 1;
        break;
      }
      case 1: {
        this._context.lineTo(e, t);
        break;
      }
      default: {
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, bt);
        break;
      }
    }
  },
  result: xt
};
var On = new Bt(), yn, Gs, ks, ue, pe, ye = {
  point: xt,
  lineStart: function() {
    ye.point = $a;
  },
  lineEnd: function() {
    yn && _s(Gs, ks), ye.point = xt;
  },
  polygonStart: function() {
    yn = !0;
  },
  polygonEnd: function() {
    yn = null;
  },
  result: function() {
    var e = +On;
    return On = new Bt(), e;
  }
};
function $a(e, t) {
  ye.point = _s, Gs = ue = e, ks = pe = t;
}
function _s(e, t) {
  ue -= e, pe -= t, On.add(Et(ue * ue + pe * pe)), ue = e, pe = t;
}
let Zi, $e, Yi, zi;
class Wi {
  constructor(t) {
    this._append = t == null ? Fs : tr(t), this._radius = 4.5, this._ = "";
  }
  pointRadius(t) {
    return this._radius = +t, this;
  }
  polygonStart() {
    this._line = 0;
  }
  polygonEnd() {
    this._line = NaN;
  }
  lineStart() {
    this._point = 0;
  }
  lineEnd() {
    this._line === 0 && (this._ += "Z"), this._point = NaN;
  }
  point(t, n) {
    switch (this._point) {
      case 0: {
        this._append`M${t},${n}`, this._point = 1;
        break;
      }
      case 1: {
        this._append`L${t},${n}`;
        break;
      }
      default: {
        if (this._append`M${t},${n}`, this._radius !== Yi || this._append !== $e) {
          const i = this._radius, s = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, Yi = i, $e = this._append, zi = this._, this._ = s;
        }
        this._ += zi;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Fs(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function tr(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Fs;
  if (t !== Zi) {
    const n = 10 ** t;
    Zi = t, $e = function(s) {
      let o = 1;
      this._ += s[0];
      for (const a = s.length; o < a; ++o)
        this._ += Math.round(arguments[o] * n) / n + s[o];
    };
  }
  return $e;
}
function Ue(e, t) {
  let n = 3, i = 4.5, s, o;
  function a(r) {
    return r && (typeof i == "function" && o.pointRadius(+i.apply(this, arguments)), te(r, s(o))), o.result();
  }
  return a.area = function(r) {
    return te(r, s(Ht)), Ht.result();
  }, a.measure = function(r) {
    return te(r, s(ye)), ye.result();
  }, a.bounds = function(r) {
    return te(r, s(Be)), Be.result();
  }, a.centroid = function(r) {
    return te(r, s(wt)), wt.result();
  }, a.projection = function(r) {
    return arguments.length ? (s = r == null ? (e = null, Pn) : (e = r).stream, a) : e;
  }, a.context = function(r) {
    return arguments.length ? (o = r == null ? (t = null, new Wi(n)) : new Ms(t = r), typeof i != "function" && o.pointRadius(i), a) : t;
  }, a.pointRadius = function(r) {
    return arguments.length ? (i = typeof r == "function" ? r : (o.pointRadius(+r), +r), a) : i;
  }, a.digits = function(r) {
    if (!arguments.length) return n;
    if (r == null) n = null;
    else {
      const h = Math.floor(r);
      if (!(h >= 0)) throw new RangeError(`invalid digits: ${r}`);
      n = h;
    }
    return t === null && (o = new Wi(n)), a;
  }, a.projection(e).digits(n).context(t);
}
function Qn(e) {
  return function(t) {
    var n = new Hn();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function Hn() {
}
Hn.prototype = {
  constructor: Hn,
  point: function(e, t) {
    this.stream.point(e, t);
  },
  sphere: function() {
    this.stream.sphere();
  },
  lineStart: function() {
    this.stream.lineStart();
  },
  lineEnd: function() {
    this.stream.lineEnd();
  },
  polygonStart: function() {
    this.stream.polygonStart();
  },
  polygonEnd: function() {
    this.stream.polygonEnd();
  }
};
function Xn(e, t, n) {
  var i = e.clipExtent && e.clipExtent();
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), te(n, e.stream(Be)), t(Be.result()), i != null && e.clipExtent(i), e;
}
function Ns(e, t, n) {
  return Xn(e, function(i) {
    var s = t[1][0] - t[0][0], o = t[1][1] - t[0][1], a = Math.min(s / (i[1][0] - i[0][0]), o / (i[1][1] - i[0][1])), r = +t[0][0] + (s - a * (i[1][0] + i[0][0])) / 2, h = +t[0][1] + (o - a * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * a).translate([r, h]);
  }, n);
}
function er(e, t, n) {
  return Ns(e, [[0, 0], t], n);
}
function nr(e, t, n) {
  return Xn(e, function(i) {
    var s = +t, o = s / (i[1][0] - i[0][0]), a = (s - o * (i[1][0] + i[0][0])) / 2, r = -o * i[0][1];
    e.scale(150 * o).translate([a, r]);
  }, n);
}
function ir(e, t, n) {
  return Xn(e, function(i) {
    var s = +t, o = s / (i[1][1] - i[0][1]), a = -o * i[0][0], r = (s - o * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * o).translate([a, r]);
  }, n);
}
var Li = 16, sr = z(30 * X);
function Vi(e, t) {
  return +t ? ar(e, t) : or(e);
}
function or(e) {
  return Qn({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function ar(e, t) {
  function n(i, s, o, a, r, h, c, l, f, d, u, p, w, b) {
    var y = c - i, x = l - s, g = y * y + x * x;
    if (g > 4 * t && w--) {
      var m = a + d, E = r + u, _ = h + p, v = Et(m * m + E * E + _ * _), M = Ut(_ /= v), N = q(q(_) - 1) < J || q(o - f) < J ? (o + f) / 2 : Yt(E, m), F = e(N, M), G = F[0], U = F[1], T = G - i, R = U - s, S = x * T - y * R;
      (S * S / g > t || q((y * T + x * R) / g - 0.5) > 0.3 || a * d + r * u + h * p < sr) && (n(i, s, o, a, r, h, G, U, N, m /= v, E /= v, _, w, b), b.point(G, U), n(G, U, N, m, E, _, c, l, f, d, u, p, w, b));
    }
  }
  return function(i) {
    var s, o, a, r, h, c, l, f, d, u, p, w, b = {
      point: y,
      lineStart: x,
      lineEnd: m,
      polygonStart: function() {
        i.polygonStart(), b.lineStart = E;
      },
      polygonEnd: function() {
        i.polygonEnd(), b.lineStart = x;
      }
    };
    function y(M, N) {
      M = e(M, N), i.point(M[0], M[1]);
    }
    function x() {
      f = NaN, b.point = g, i.lineStart();
    }
    function g(M, N) {
      var F = re([M, N]), G = e(M, N);
      n(f, d, l, u, p, w, f = G[0], d = G[1], l = M, u = F[0], p = F[1], w = F[2], Li, i), i.point(f, d);
    }
    function m() {
      b.point = y, i.lineEnd();
    }
    function E() {
      x(), b.point = _, b.lineEnd = v;
    }
    function _(M, N) {
      g(s = M, N), o = f, a = d, r = u, h = p, c = w, b.point = g;
    }
    function v() {
      n(f, d, l, u, p, w, o, a, s, r, h, c, Li, i), b.lineEnd = m, m();
    }
    return b;
  };
}
var rr = Qn({
  point: function(e, t) {
    this.stream.point(e * X, t * X);
  }
});
function cr(e) {
  return Qn({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function lr(e, t, n, i, s) {
  function o(a, r) {
    return a *= i, r *= s, [t + e * a, n - e * r];
  }
  return o.invert = function(a, r) {
    return [(a - t) / e * i, (n - r) / e * s];
  }, o;
}
function Ki(e, t, n, i, s, o) {
  if (!o) return lr(e, t, n, i, s);
  var a = z(o), r = Y(o), h = a * e, c = r * e, l = a / e, f = r / e, d = (r * n - a * t) / e, u = (r * t + a * n) / e;
  function p(w, b) {
    return w *= i, b *= s, [h * w - c * b + t, n - c * w - h * b];
  }
  return p.invert = function(w, b) {
    return [i * (l * w - f * b + d), s * (u - f * w - l * b)];
  }, p;
}
function Xt(e) {
  return js(function() {
    return e;
  })();
}
function js(e) {
  var t, n = 150, i = 480, s = 250, o = 0, a = 0, r = 0, h = 0, c = 0, l, f = 0, d = 1, u = 1, p = null, w = Ui, b = null, y, x, g, m = Pn, E = 0.5, _, v, M, N, F;
  function G(S) {
    return M(S[0] * X, S[1] * X);
  }
  function U(S) {
    return S = M.invert(S[0], S[1]), S && [S[0] * ht, S[1] * ht];
  }
  G.stream = function(S) {
    return N && F === S ? N : N = rr(cr(l)(w(_(m(F = S)))));
  }, G.preclip = function(S) {
    return arguments.length ? (w = S, p = void 0, R()) : w;
  }, G.postclip = function(S) {
    return arguments.length ? (m = S, b = y = x = g = null, R()) : m;
  }, G.clipAngle = function(S) {
    return arguments.length ? (w = +S ? Ja(p = S * X) : (p = null, Ui), R()) : p * ht;
  }, G.clipExtent = function(S) {
    return arguments.length ? (m = S == null ? (b = y = x = g = null, Pn) : Ya(b = +S[0][0], y = +S[0][1], x = +S[1][0], g = +S[1][1]), R()) : b == null ? null : [[b, y], [x, g]];
  }, G.scale = function(S) {
    return arguments.length ? (n = +S, T()) : n;
  }, G.translate = function(S) {
    return arguments.length ? (i = +S[0], s = +S[1], T()) : [i, s];
  }, G.center = function(S) {
    return arguments.length ? (o = S[0] % 360 * X, a = S[1] % 360 * X, T()) : [o * ht, a * ht];
  }, G.rotate = function(S) {
    return arguments.length ? (r = S[0] % 360 * X, h = S[1] % 360 * X, c = S.length > 2 ? S[2] % 360 * X : 0, T()) : [r * ht, h * ht, c * ht];
  }, G.angle = function(S) {
    return arguments.length ? (f = S % 360 * X, T()) : f * ht;
  }, G.reflectX = function(S) {
    return arguments.length ? (d = S ? -1 : 1, T()) : d < 0;
  }, G.reflectY = function(S) {
    return arguments.length ? (u = S ? -1 : 1, T()) : u < 0;
  }, G.precision = function(S) {
    return arguments.length ? (_ = Vi(v, E = S * S), R()) : Et(E);
  }, G.fitExtent = function(S, k) {
    return Ns(G, S, k);
  }, G.fitSize = function(S, k) {
    return er(G, S, k);
  }, G.fitWidth = function(S, k) {
    return nr(G, S, k);
  }, G.fitHeight = function(S, k) {
    return ir(G, S, k);
  };
  function T() {
    var S = Ki(n, 0, 0, d, u, f).apply(null, t(o, a)), k = Ki(n, i - S[0], s - S[1], d, u, f);
    return l = ps(r, h, c), v = Nn(t, k), M = Nn(l, v), _ = Vi(v, E), R();
  }
  function R() {
    return N = F = null, G;
  }
  return function() {
    return t = e.apply(this, arguments), G.invert = t.invert && U, T();
  };
}
function Ps(e) {
  var t = 0, n = Z / 3, i = js(e), s = i(t, n);
  return s.parallels = function(o) {
    return arguments.length ? i(t = o[0] * X, n = o[1] * X) : [t * ht, n * ht];
  }, s;
}
function hr(e) {
  var t = z(e);
  function n(i, s) {
    return [i * t, Y(s) / t];
  }
  return n.invert = function(i, s) {
    return [i / t, Ut(s * t)];
  }, n;
}
function fr(e, t) {
  var n = Y(e), i = (n + Y(t)) / 2;
  if (q(i) < J) return hr(e);
  var s = 1 + n * (2 * i - n), o = Et(s) / i;
  function a(r, h) {
    var c = Et(s - 2 * i * Y(h)) / i;
    return [c * Y(r *= i), o - c * z(r)];
  }
  return a.invert = function(r, h) {
    var c = o - h, l = Yt(r, q(c)) * Zt(c);
    return c * i < 0 && (l -= Z * Zt(r) * Zt(c)), [l / i, Ut((s - (r * r + c * c) * i * i) / (2 * i))];
  }, a;
}
function qi() {
  return Ps(fr).scale(155.424).center([0, 33.6442]);
}
function dr(e) {
  return function(t, n) {
    var i = z(t), s = z(n), o = e(i * s);
    return o === 1 / 0 ? [2, 0] : [
      o * s * Y(t),
      o * Y(n)
    ];
  };
}
function en(e) {
  return function(t, n) {
    var i = Et(t * t + n * n), s = e(i), o = Y(s), a = z(s);
    return [
      Yt(t * o, i * a),
      Ut(i && n * o / i)
    ];
  };
}
var Rs = dr(function(e) {
  return Et(2 / (1 + e));
});
Rs.invert = en(function(e) {
  return 2 * Ut(e / 2);
});
function Bi() {
  return Xt(Rs).scale(124.75).clipAngle(180 - 1e-3);
}
function nn(e, t) {
  return [e, Gn(us(($ + t) / 2))];
}
nn.invert = function(e, t) {
  return [e, 2 * ve(Pa(t)) - $];
};
function ur() {
  return pr(nn).scale(961 / bt);
}
function pr(e) {
  var t = Xt(e), n = t.center, i = t.scale, s = t.translate, o = t.clipExtent, a = null, r, h, c;
  t.scale = function(f) {
    return arguments.length ? (i(f), l()) : i();
  }, t.translate = function(f) {
    return arguments.length ? (s(f), l()) : s();
  }, t.center = function(f) {
    return arguments.length ? (n(f), l()) : n();
  }, t.clipExtent = function(f) {
    return arguments.length ? (f == null ? a = r = h = c = null : (a = +f[0][0], r = +f[0][1], h = +f[1][0], c = +f[1][1]), l()) : a == null ? null : [[a, r], [h, c]];
  };
  function l() {
    var f = Z * i(), d = t(Ta(t.rotate()).invert([0, 0]));
    return o(a == null ? [[d[0] - f, d[1] - f], [d[0] + f, d[1] + f]] : e === nn ? [[Math.max(d[0] - f, a), r], [Math.min(d[0] + f, h), c]] : [[a, Math.max(d[1] - f, r)], [h, Math.min(d[1] + f, c)]]);
  }
  return l();
}
function Ae(e) {
  return us(($ + e) / 2);
}
function mr(e, t) {
  var n = z(e), i = e === t ? Y(e) : Gn(n / z(t)) / Gn(Ae(t) / Ae(e)), s = n * pn(Ae(e), i) / i;
  if (!i) return nn;
  function o(a, r) {
    s > 0 ? r < -$ + J && (r = -$ + J) : r > $ - J && (r = $ - J);
    var h = s / pn(Ae(r), i);
    return [h * Y(i * a), s - h * z(i * a)];
  }
  return o.invert = function(a, r) {
    var h = s - r, c = Zt(i) * Et(a * a + h * h), l = Yt(a, q(h)) * Zt(h);
    return h * i < 0 && (l -= Z * Zt(a) * Zt(h)), [l / i, 2 * ve(pn(s / c, 1 / i)) - $];
  }, o;
}
function gr() {
  return Ps(mr).scale(109.5).parallels([30, 30]);
}
function Jn(e, t) {
  return [e, t];
}
Jn.invert = Jn;
function Zn() {
  return Xt(Jn).scale(152.63);
}
function Ts(e, t) {
  var n = z(t), i = z(e) * n;
  return [n * Y(e) / i, Y(t) / i];
}
Ts.invert = en(ve);
function br() {
  return Xt(Ts).scale(144.049).clipAngle(60);
}
function Cs(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
Cs.invert = function(e, t) {
  var n = t, i = 25, s;
  do {
    var o = n * n, a = o * o;
    n -= s = (n * (1.007226 + o * (0.015085 + a * (-0.044475 + 0.028874 * o - 5916e-6 * a))) - t) / (1.007226 + o * (0.015085 * 3 + a * (-0.044475 * 7 + 0.028874 * 9 * o - 5916e-6 * 11 * a)));
  } while (q(s) > J && --i > 0);
  return [
    e / (0.8707 + (o = n * n) * (-0.131979 + o * (-0.013791 + o * o * o * (3971e-6 - 1529e-6 * o)))),
    n
  ];
};
function Qi() {
  return Xt(Cs).scale(175.295);
}
function Is(e, t) {
  return [z(t) * Y(e), Y(t)];
}
Is.invert = en(Ut);
function yr() {
  return Xt(Is).scale(249.5).clipAngle(90 + J);
}
function Us(e, t) {
  var n = z(t), i = 1 + z(e) * n;
  return [n * Y(e) / i, Y(t) / i];
}
Us.invert = en(function(e) {
  return 2 * ve(e);
});
function wr() {
  return Xt(Us).scale(250).clipAngle(142);
}
const xr = {
  density: null,
  // null = auto from canvas width
  scale: 18,
  // px max-arrow length
  color: "rgba(255,255,255,0.85)",
  cmap: null,
  // if set, color by magnitude
  linewidth: 1,
  headSize: 3,
  // px
  vmin: null,
  vmax: null
};
class Er {
  constructor(t, n, i, s, o = {}) {
    this._lons = t, this._lats = n, this._opts = { ...xr, ...o };
    const a = t.length, r = n.length;
    this._nlon = a, this._nlat = r, this._u = Xi(i, r, a), this._v = Xi(s, r, a);
    let h = 1 / 0, c = -1 / 0;
    for (let l = 0; l < this._u.length; l++) {
      const f = Math.hypot(this._u[l], this._v[l]);
      isFinite(f) && (f < h && (h = f), f > c && (c = f));
    }
    this._minM = o.vmin ?? h, this._maxM = o.vmax ?? c;
  }
  /**
   * Render arrows as SVG path elements into an existing <g> group.
   * @param {SVGGElement} group        SVG group element to render into
   * @param {Function}    projectFn    [lon, lat] → [x, y] in pixels
   * @param {number}      canvasWidth  used for density auto-tuning
   */
  render(t, n, i) {
    const s = this._opts, o = this._nlon, a = this._nlat, r = "http://www.w3.org/2000/svg", h = s.density ?? Math.max(1, Math.round(o / 30)), c = s.cmap ? Jt(s.cmap) : null, l = this._maxM - this._minM || 1;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let f = 0; f < a; f += h)
      for (let d = 0; d < o; d += h) {
        const u = f * o + d, p = this._u[u], w = this._v[u];
        if (!isFinite(p) || !isFinite(w)) continue;
        const b = Math.hypot(p, w);
        if (b === 0) continue;
        const y = n([this._lons[d], this._lats[f]]);
        if (!y) continue;
        const x = 0.5, g = n([this._lons[d] + x, this._lats[f]]), m = n([this._lons[d], this._lats[f] + x]);
        if (!g || !m) continue;
        const E = (g[0] - y[0]) / x, _ = (g[1] - y[1]) / x, v = (m[0] - y[0]) / x, M = (m[1] - y[1]) / x, N = Math.min(b, this._maxM) / this._maxM * s.scale, F = p / b, G = w / b, U = (E * F + v * G) * N / Math.hypot(E, _), T = (_ * F + M * G) * N / Math.hypot(E, _), R = c ? `rgb(${c(Math.max(0, Math.min(1, (b - this._minM) / l))).join(",")})` : s.color, S = y[0] - U / 2, k = y[1] - T / 2, P = y[0] + U / 2, C = y[1] + T / 2, I = document.createElementNS(r, "line");
        I.setAttribute("x1", S), I.setAttribute("y1", k), I.setAttribute("x2", P), I.setAttribute("y2", C), I.setAttribute("stroke", R), I.setAttribute("stroke-width", s.linewidth), I.setAttribute("stroke-linecap", "round"), t.appendChild(I);
        const A = Math.atan2(T, U), D = s.headSize, V = P - D * Math.cos(A - Math.PI / 7), Q = C - D * Math.sin(A - Math.PI / 7), K = P - D * Math.cos(A + Math.PI / 7), W = C - D * Math.sin(A + Math.PI / 7), tt = document.createElementNS(r, "polygon");
        tt.setAttribute("points", `${P},${C} ${V},${Q} ${K},${W}`), tt.setAttribute("fill", R), t.appendChild(tt);
      }
  }
}
function Xi(e, t, n) {
  if (e instanceof Float32Array || e instanceof Float64Array || !Array.isArray(e[0])) return e;
  const s = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let a = 0; a < n; a++)
      s[o * n + a] = e[o][a];
  return s;
}
const Sr = {
  equirectangular: Zn,
  platecarree: Zn,
  mercator: ur,
  orthographic: yr,
  naturalearth: Qi,
  naturalearth1: Qi,
  stereographic: wr,
  azimuthalequalarea: Bi,
  equalarea: Bi,
  coniquequalarea: qi,
  albers: qi,
  lambertconformal: gr,
  gnomonic: br
};
function vr(e) {
  const t = (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
  return Sr[t] ?? Zn;
}
const $i = 960;
class Rr {
  /**
   * @param {string|Element} container  CSS selector or DOM element
   * @param {object} options
   * @param {string}   options.projection   Projection name (default 'equirectangular')
   * @param {string}   options.background   Background color (default '#090912')
   * @param {boolean}  options.graticule    Draw lat/lon grid (default true)
   * @param {string}   options.graticuleColor
   * @param {number[]} options.center       [lon, lat] map center (default [0,0])
   * @param {number[]} options.rotate       [λ,φ,γ] explicit d3 rotation (overrides center)
   * @param {boolean}  options.tooltip      Enable hover tooltip (default true)
   */
  constructor(t, n = {}) {
    this._el = typeof t == "string" ? document.querySelector(t) : t;
    const {
      projection: i = "equirectangular",
      background: s = "#090912",
      graticule: o = !0,
      graticuleColor: a = "rgba(255,255,255,0.09)",
      center: r = [0, 0],
      rotate: h = null,
      tooltip: c = !0,
      interactive: l = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: f = null
    } = n;
    this._background = s, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._fieldData = null, this._gratEl = null, this._activeAnims = [], this._extent = f || null, this._projName = i, this._bgImageData = null;
    const d = this._el.getBoundingClientRect();
    this._w = d.width || 900, this._h = d.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = s, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const p = "http://www.w3.org/2000/svg";
    if (this._NS = p, this._svg = document.createElementNS(p, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._el.appendChild(this._svg), c && (this._tip = document.createElement("div"), Object.assign(this._tip.style, {
      position: "absolute",
      pointerEvents: "none",
      display: "none",
      background: "rgba(8,8,20,0.88)",
      color: "#e2e8f0",
      font: '12px/1.6 ui-monospace,"Cascadia Code",monospace',
      padding: "6px 10px",
      borderRadius: "5px",
      whiteSpace: "pre",
      border: "1px solid rgba(255,255,255,0.18)",
      boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
      zIndex: "10"
    }), this._el.appendChild(this._tip), this._canvas.addEventListener("mousemove", this._onMove.bind(this)), this._canvas.addEventListener("mouseleave", () => {
      this._tip.style.display = "none";
    })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", this._onClick.bind(this)), l && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = vr(i)().fitSize([this._w, this._h], { type: "Sphere" }), h ? this._proj.rotate(h) : (r[0] !== 0 || r[1] !== 0) && this._proj.rotate([-r[0], -r[1], 0]), f) {
      const [w, b, y, x] = f, g = Math.min(this._w, this._h) * 0.04, m = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[w, y], [w, x], [b, x], [b, y], [w, y]]]
        }
      };
      this._proj.fitExtent([[g, g], [this._w - g, this._h - g]], m);
    }
    this._path = Ue().projection(this._proj), this._sphereSvg = document.createElementNS(p, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(p, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", s), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), o && (this._gratEl = document.createElementNS(p, "path"), this._gratEl.setAttribute("d", this._path(Oi()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", a), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
  }
  // ── Public field API (matches GeoSphere) ──────────────────────────────────
  /**
   * Smooth colour-filled field.  Equivalent to ax.pcolormesh() in cartopy.
   * @param {number[]} lons   1D lon array, ascending
   * @param {number[]} lats   1D lat array, ascending or descending
   * @param {Array}    field  2D array field[j][i] or flat TypedArray
   * @param {object}   opts   { cmap, alpha, vmin, vmax, name, units }
   * @returns {number} layer id
   */
  pcolormesh(t, n, i, s = {}) {
    const o = ++this._nextId, { cmap: a = "viridis", alpha: r = 0.85, vmin: h = null, vmax: c = null } = s, l = xn(t, n, i, h, c);
    return this._rasterize(l, t, n, Jt(a), r, null), this._storeField(t, n, l, s), this._layers.push({ id: o, type: "pcolormesh", lons: t, lats: n, field: i, opts: s }), o;
  }
  /**
   * Banded colour-filled field — equivalent to ax.contourf() in cartopy.
   * Rendered as SVG polygons from the SAME marching-squares rings as
   * contour() isolines (see contourGeom.js), so band boundaries and isolines
   * coincide exactly when given the same levels.
   * @param {number|number[]} opts.levels  Number of bands, or explicit edges
   */
  contourf(t, n, i, s = {}) {
    const o = ++this._nextId, { vmin: a = null, vmax: r = null } = s, h = this._renderContourfSvg(t, n, i, s);
    return this._insertFieldGroup(h), this._storeField(t, n, xn(t, n, i, a, r), s), this._layers.push({ id: o, type: "contourf", lons: t, lats: n, field: i, opts: s, svgGroup: h }), o;
  }
  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(t, n, i, s = {}) {
    const o = ++this._nextId, a = this._renderContourSvg(t, n, i, s);
    return this._svg.appendChild(a), this._layers.push({ id: o, type: "contour", lons: t, lats: n, field: i, opts: s, svgGroup: a }), o;
  }
  /**
   * Add a geographic feature (coastlines, borders) as SVG paths.
   * GeoJSON is fetched once and cached for reprojection on setExtent().
   * @param {string} type   'coastlines' | 'borders'
   * @param {object} opts   { color, linewidth, opacity, url }
   */
  addFeature(t, n = {}) {
    const i = t === "coastlines" ? "rgba(200,220,255,0.85)" : "rgba(180,180,200,0.5)", { color: s = i, linewidth: o = 0.8, opacity: a = 1, url: r = null, fill: h = "none" } = n, c = this._featureGroups.find((p) => p.type === t);
    if (c)
      return c.opts = { color: s, linewidth: o, opacity: a }, c.svgGroup.setAttribute("opacity", String(a)), c.geojson && this._renderFeature(c), this;
    const l = r || ds[t];
    if (!l)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const f = this._NS, d = document.createElementNS(f, "g");
    d.setAttribute("class", `tp-feature-${t}`), d.setAttribute("opacity", String(a)), this._svg.appendChild(d);
    const u = { type: t, opts: { color: s, linewidth: o, opacity: a, fill: h }, svgGroup: d, geojson: null };
    return this._featureGroups.push(u), fetch(l).then((p) => p.json()).then((p) => {
      u.geojson = p, this._renderFeature(u);
    }).catch((p) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, p)), this;
  }
  /**
   * Vector field arrows — equivalent to ax.quiver() in cartopy.
   * @param {number[]} lons   1D lon array
   * @param {number[]} lats   1D lat array
   * @param {Array}    u      east-west wind component (2D or flat)
   * @param {Array}    v      north-south wind component (2D or flat)
   * @param {object}   opts   { density, scale, color, cmap, linewidth, headSize, vmin, vmax }
   * @returns {number} layer id
   */
  quiver(t, n, i, s, o = {}) {
    const a = ++this._nextId, r = this._NS, h = document.createElementNS(r, "g");
    h.setAttribute("class", `tp-quiver-${a}`), this._svg.appendChild(h);
    const c = new Er(t, n, i, s, o);
    return c.render(h, (l) => this._proj(l), this._w), this._layers.push({ id: a, type: "quiver", lons: t, lats: n, u: i, v: s, opts: o, svgGroup: h, qLayer: c }), a;
  }
  /**
   * Drop a labelled marker at a geographic point.
   * Equivalent to ax.plot(lon, lat, marker='*') in cartopy.
   * @returns {number} marker id (use clearMarker(id) to remove)
   */
  marker(t, n, i = {}) {
    const {
      label: s = null,
      color: o = "#fbbf24",
      size: a = 6,
      ringColor: r = "rgba(0,0,0,0.85)"
    } = i, h = this._NS, c = document.createElementNS(h, "g");
    c.setAttribute("class", "tp-marker");
    const l = document.createElementNS(h, "circle"), f = document.createElementNS(h, "circle");
    c.appendChild(f), c.appendChild(l);
    let d = null;
    s && (d = document.createElementNS(h, "text"), d.setAttribute("font-size", "11"), d.setAttribute("font-family", "system-ui, sans-serif"), d.setAttribute("fill", "#e2e8f0"), d.setAttribute("paint-order", "stroke"), d.setAttribute("stroke", "rgba(0,0,0,0.85)"), d.setAttribute("stroke-width", "3"), d.textContent = s, c.appendChild(d));
    const u = { lat: t, lon: n, color: o, size: a, ringColor: r, label: s, svgEl: c, circleEl: l, ringEl: f, labelEl: d, id: ++this._nextId };
    return this._markers.push(u), this._svg.appendChild(c), this._renderMarker(u), u.id;
  }
  clearMarker(t) {
    const n = this._markers.findIndex((i) => i.id === t);
    n < 0 || (this._markers[n].svgEl.remove(), this._markers.splice(n, 1));
  }
  clearMarkers() {
    this._markers.forEach((t) => t.svgEl.remove()), this._markers = [];
  }
  _renderMarker(t) {
    const n = this._proj([t.lon, t.lat]);
    if (!n) {
      t.svgEl.style.display = "none";
      return;
    }
    t.svgEl.style.display = "", t.circleEl.setAttribute("cx", n[0]), t.circleEl.setAttribute("cy", n[1]), t.circleEl.setAttribute("r", t.size), t.circleEl.setAttribute("fill", t.color), t.ringEl.setAttribute("cx", n[0]), t.ringEl.setAttribute("cy", n[1]), t.ringEl.setAttribute("r", t.size + 2), t.ringEl.setAttribute("fill", "none"), t.ringEl.setAttribute("stroke", t.ringColor), t.ringEl.setAttribute("stroke-width", "2"), t.labelEl && (t.labelEl.setAttribute("x", n[0] + t.size + 4), t.labelEl.setAttribute("y", n[1] + 4));
  }
  /**
   * Register a click handler.  Receives { lat, lon, value, x, y } on every map click.
   * @returns {Function} unsubscribe function
   */
  onClick(t) {
    return this._clickHandlers.push(t), () => {
      const n = this._clickHandlers.indexOf(t);
      n >= 0 && this._clickHandlers.splice(n, 1);
    };
  }
  _onClick(t) {
    if (!this._clickHandlers.length) return;
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, s = t.clientY - n.top, o = this._proj.invert([i, s]);
    if (!o) return;
    const [a, r] = o;
    if (!isFinite(a) || !isFinite(r)) return;
    let h = NaN;
    if (this._fieldData) {
      const c = this._fieldData;
      h = wn(a, r, c.lons, c.lats, c.get, c.nlon, c.nlat);
    }
    for (const c of this._clickHandlers) c({ lat: r, lon: a, value: h, x: i, y: s });
  }
  _setupInteraction() {
    let t = !1, n = !1, i, s, o, a;
    this._canvas.style.cursor = "grab", this._canvas.addEventListener("mousedown", (c) => {
      t = !0, n = !1, i = c.clientX, s = c.clientY;
      const l = this._proj.translate();
      o = l[0], a = l[1], this._canvas.style.cursor = "grabbing", c.preventDefault();
    });
    const r = (c) => {
      if (!t) return;
      const l = c.clientX - i, f = c.clientY - s;
      (Math.abs(l) > 3 || Math.abs(f) > 3) && (n = !0), this._proj.translate([o + l, a + f]), this._redrawAll();
    }, h = () => {
      t && (t = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", r), window.addEventListener("mouseup", h), this._canvas.addEventListener("click", (c) => {
      n && (c.stopImmediatePropagation(), n = !1);
    }, !0), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const l = c.deltaY < 0 ? 1.12 : 1 / 1.12, f = this._canvas.getBoundingClientRect(), d = c.clientX - f.left, u = c.clientY - f.top, p = this._proj.scale(), w = this._proj.translate(), b = p * l, y = d - (d - w[0]) * (b / p), x = u - (u - w[1]) * (b / p);
      this._proj.scale(b).translate([y, x]), this._redrawAll();
    }, { passive: !1 });
  }
  _renderFeature(t) {
    if (t.svgGroup.innerHTML = "", t.geojson && t.geojson.features && t.geojson.features.length > 0 && t.geojson.features[0].geometry && t.geojson.features[0].geometry.type === "Point") {
      t.geojson.features.forEach((i) => {
        const s = i.properties.NAME || i.properties.name || i.properties.NAMEASCII;
        if (!s) return;
        const [o, a] = i.geometry.coordinates, r = this._proj([o, a]);
        if (!r || r[0] < 0 || r[0] > this._w || r[1] < 0 || r[1] > this._h) return;
        const h = document.createElementNS(this._NS, "text");
        h.setAttribute("x", String(r[0])), h.setAttribute("y", String(r[1])), h.setAttribute("font-size", "10"), h.setAttribute("font-family", "system-ui, sans-serif"), h.setAttribute("font-weight", "bold"), h.setAttribute("fill", t.opts.color || "#ffffff"), h.setAttribute("text-anchor", "middle"), h.setAttribute("alignment-baseline", "middle"), h.setAttribute("paint-order", "stroke"), h.setAttribute("stroke", "rgba(0,0,0,0.85)"), h.setAttribute("stroke-width", "3"), h.textContent = s, t.svgGroup.appendChild(h);
      });
      return;
    }
    const n = document.createElementNS(this._NS, "path");
    n.setAttribute("d", this._path(t.geojson)), n.setAttribute("fill", t.opts.fill || "none"), n.setAttribute("stroke", t.opts.color), n.setAttribute("stroke-width", String(t.opts.linewidth)), t.svgGroup.appendChild(n);
  }
  // ── Animation ─────────────────────────────────────────────────────────────
  /**
   * Animate through an array of field frames.  Same API as GeoSphere.animate().
   *
   * frames: array of { lons, lats, field } objects
   *         OR compact format { lons, lats, frames: [{ field, coord_value }] }
   *         (compact is what pyterraplot.binary.pack_frames() / frames_compact() produces)
   *
   * options.type:         'pcolormesh' | 'contourf'  (default 'pcolormesh')
   * options.interval:     ms between frames  (default 600)
   * options.loop:         loop back to start (default true)
   * options.layerOptions: passed to pcolormesh / contourf
   * options.onFrame:      callback(frameIndex, frameData)
   *
   * Returns { play(), pause(), stop(), seek(i), frame }
   */
  animate(t, n = {}) {
    const {
      type: i = "pcolormesh",
      interval: s = 600,
      loop: o = !0,
      layerOptions: a = {},
      onFrame: r = null
    } = n;
    let h, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, h = t.frames) : h = t;
    let f = 0, d = !1, u = null;
    const p = (E) => {
      const _ = h[E], v = c ?? _.lons, M = l ?? _.lats;
      this.clear(i), this[i](v, M, _.field, a), r == null || r(E, _);
    }, w = () => {
      p(f), f = (f + 1) % h.length, !o && f === 0 && y();
    }, b = () => {
      d || (d = !0, w(), u = setInterval(w, s));
    }, y = () => {
      d = !1, clearInterval(u);
    }, x = () => {
      y(), f = 0, this.clear(i);
    }, g = (E) => {
      f = Math.max(0, Math.min(h.length - 1, E)), p(f);
    };
    b();
    const m = { play: b, pause: y, stop: x, seek: g, get frame() {
      return f;
    } };
    return this._activeAnims.push(m), m;
  }
  // ── Layer management ──────────────────────────────────────────────────────
  clear(t) {
    if (typeof t == "number") {
      const n = this._layers.findIndex((i) => i.id === t);
      n >= 0 && (this._drop(this._layers[n]), this._layers.splice(n, 1));
    } else
      this._layers = this._layers.filter((n) => n.type === t ? (this._drop(n), !1) : !0);
    this._layers.some((n) => n.type === "pcolormesh" || n.type === "contourf") || (this._ctx.clearRect(0, 0, this._w, this._h), this._fieldData = null);
  }
  clearAll() {
    this._ctx.clearRect(0, 0, this._w, this._h), this._layers.forEach((t) => {
      var n;
      return (n = t.svgGroup) == null ? void 0 : n.remove();
    }), this._layers = [], this._fieldData = null;
  }
  /**
   * Add a text title to the map.
   * @param {string} text
   * @param {object} opts  { x, y, color, fontSize, anchor }
   */
  title(t, n = {}) {
    const {
      x: i = this._w / 2,
      y: s = 18,
      color: o = "rgba(226,232,240,0.92)",
      fontSize: a = 14,
      anchor: r = "middle"
    } = n, h = this._NS;
    return this._titleEl || (this._titleEl = document.createElementNS(h, "text"), this._titleEl.setAttribute("class", "tp-title"), this._titleEl.setAttribute("font-family", "system-ui, sans-serif"), this._svg.appendChild(this._titleEl)), this._titleEl.setAttribute("x", i), this._titleEl.setAttribute("y", s), this._titleEl.setAttribute("fill", o), this._titleEl.setAttribute("font-size", a), this._titleEl.setAttribute("text-anchor", r), this._titleEl.textContent = t, this;
  }
  /**
   * Tear down: stop animations, remove DOM, disconnect observers.
   */
  dispose() {
    var t, n;
    this._activeAnims.forEach((i) => {
      var s;
      return (s = i.pause) == null ? void 0 : s.call(i);
    }), this._activeAnims = [], (t = this._resizeObs) == null || t.disconnect(), this._clickHandlers = [], this._layers.forEach((i) => {
      var s;
      return (s = i.svgGroup) == null ? void 0 : s.remove();
    }), this._layers = [], this._featureGroups.forEach((i) => i.svgGroup.remove()), this._featureGroups = [], this._markers.forEach((i) => i.svgEl.remove()), this._markers = [], this._svg.remove(), this._sphereSvg.remove(), this._canvas.remove(), (n = this._tip) == null || n.remove();
  }
  _handleResize() {
    const t = this._el.getBoundingClientRect(), n = Math.round(t.width || this._w), i = Math.round(t.height || this._h);
    if (n === this._w && i === this._h || n < 10 || i < 10) return;
    this._w = n, this._h = i, this._canvas.width = n, this._canvas.height = i, this._svg.setAttribute("width", n), this._svg.setAttribute("height", i), this._sphereSvg.setAttribute("width", n), this._sphereSvg.setAttribute("height", i);
    const s = this._proj.rotate();
    if (this._extent) {
      const [o, a, r, h] = this._extent, c = Math.min(n, i) * 0.04;
      this._proj.fitExtent(
        [[c, c], [n - c, i - c]],
        { type: "Feature", geometry: {
          type: "Polygon",
          coordinates: [[[o, r], [o, h], [a, h], [a, r], [o, r]]]
        } }
      );
    } else
      this._proj.fitSize([n, i], { type: "Sphere" }), this._proj.rotate(s);
    this._path = Ue().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
  }
  /**
   * Refit the projection to a geographic bounding box.
   * Equivalent to cartopy ax.set_extent([lon0, lon1, lat0, lat1]).
   * Triggers a full re-render of all field layers.
   * @param {[number, number, number, number]} extent  [lon0, lon1, lat0, lat1]
   */
  /**
   * Refit the projection to a geographic bounding box and re-render all layers.
   * Equivalent to cartopy ax.set_extent([lon0, lon1, lat0, lat1]).
   * @param {[number, number, number, number]} extent  [lon0, lon1, lat0, lat1]
   */
  setExtent([t, n, i, s]) {
    this._extent = [t, n, i, s];
    const o = Math.min(this._w, this._h) * 0.04;
    return this._proj.fitExtent(
      [[o, o], [this._w - o, this._h - o]],
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[t, i], [t, s], [n, s], [n, i], [t, i]]]
        }
      }
    ), this._path = Ue().projection(this._proj), this._redrawAll(), this;
  }
  /**
   * Load an equirectangular Earth image as the canvas background beneath
   * field layers. Equivalent to cartopy's stock_img() / shaded relief.
   * @param {string} url  image URL (expected 2:1 equirectangular)
   */
  addBackgroundImage(t) {
    const n = new Image();
    return n.crossOrigin = "anonymous", n.onload = () => {
      const i = document.createElement("canvas");
      i.width = n.width, i.height = n.height;
      const s = i.getContext("2d");
      s.drawImage(n, 0, 0), this._bgImageData = s.getImageData(0, 0, n.width, n.height), this._redrawAll();
    }, n.src = t, this;
  }
  /**
   * Paint only the background image through the projection (no field layers).
   * Used when no pcolormesh/contourf layer exists yet.
   */
  _drawBackgroundOnly() {
    if (!this._bgImageData) return;
    const t = Math.min(this._w, $i), n = Math.round(t * (this._h / this._w)), i = this._w / t, s = this._h / n, o = document.createElement("canvas");
    o.width = t, o.height = n;
    const a = o.getContext("2d"), r = a.createImageData(t, n), h = r.data, c = this._bgImageData.width, l = this._bgImageData.height, f = this._bgImageData.data;
    for (let d = 0; d < n; d++)
      for (let u = 0; u < t; u++) {
        const p = (u + 0.5) * i, w = (d + 0.5) * s;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [_, v] = this._proj.translate(), M = this._proj.scale(), N = p - _, F = w - v;
          if (N * N + F * F > M * M) continue;
        }
        const b = this._proj.invert([p, w]);
        if (!b) continue;
        const [y, x] = b;
        if (!isFinite(y) || !isFinite(x)) continue;
        const g = this._proj([y, x]);
        if (g && (Math.abs(g[0] - p) > 1 || Math.abs(g[1] - w) > 1)) continue;
        const m = Math.round((y + 180) / 360 * (c - 1)), E = Math.round((90 - x) / 180 * (l - 1));
        if (m >= 0 && m < c && E >= 0 && E < l) {
          const _ = (E * c + m) * 4, v = (d * t + u) * 4;
          h[v] = f[_], h[v + 1] = f[_ + 1], h[v + 2] = f[_ + 2], h[v + 3] = 255;
        }
      }
    a.putImageData(r, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(o, 0, 0, this._w, this._h);
  }
  _redrawAll() {
    this._path = Ue().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path(Oi()())), this._ctx.clearRect(0, 0, this._w, this._h), this._bgImageData && this._layers.length === 0 && this._drawBackgroundOnly();
    for (const t of this._layers)
      if (t.type === "pcolormesh") {
        const { lons: n, lats: i, field: s, opts: o } = t, a = xn(n, i, s, o.vmin ?? null, o.vmax ?? null);
        this._rasterize(
          a,
          n,
          i,
          Jt(o.cmap ?? "viridis"),
          o.alpha ?? 0.85,
          null
        ), this._storeField(n, i, a, o);
      }
    for (const t of this._layers) {
      if (t.type === "contour" && t.svgGroup) {
        t.svgGroup.remove();
        const n = this._renderContourSvg(t.lons, t.lats, t.field, t.opts);
        t.svgGroup = n, this._svg.appendChild(n);
      }
      if (t.type === "contourf" && t.svgGroup) {
        t.svgGroup.remove();
        const n = this._renderContourfSvg(t.lons, t.lats, t.field, t.opts);
        t.svgGroup = n, this._insertFieldGroup(n);
      }
    }
    for (const t of this._featureGroups)
      t.geojson && this._renderFeature(t);
    for (const t of this._layers)
      t.type === "quiver" && t.qLayer && t.svgGroup && t.qLayer.render(t.svgGroup, (n) => this._proj(n), this._w);
    for (const t of this._markers) this._renderMarker(t);
  }
  // Field-fill groups (contourf) go beneath geographic features so
  // coastlines stay visible over the fill; line groups stay on top.
  _insertFieldGroup(t) {
    var i;
    const n = (i = this._featureGroups.find((s) => {
      var o;
      return (o = s.svgGroup) == null ? void 0 : o.isConnected;
    })) == null ? void 0 : i.svgGroup;
    n ? this._svg.insertBefore(t, n) : this._svg.appendChild(t);
  }
  // Renders contourf bands as an SVG <g>: polygons from the shared contour
  // generator, painted band-0 base → ascending ≥-threshold regions (even-odd
  // keeps holes), with a mask knocking out NaN cells. Band edges are by
  // construction the same rings _renderContourSvg strokes as isolines.
  _renderContourfSvg(t, n, i, s) {
    const {
      cmap: o = "viridis",
      alpha: a = 0.85,
      levels: r = 12,
      vmin: h = null,
      vmax: c = null,
      smoothFactor: l = 4,
      chaikin: f = 2
    } = s, d = Jt(o), u = We(t, n, i, {
      levels: r,
      vmin: h,
      vmax: c,
      smoothFactor: l,
      chaikin: f
    }), { rings: p, thresholds: w, nanMask: b, nlon: y, nlat: x, cyclic: g, toLonLat: m } = u, E = w.length + 1, _ = this._NS, v = document.createElementNS(_, "g"), M = Math.max(100, this._w * 0.25), N = (C) => {
      let I = "", A = !1, D = null;
      for (let V = 0; V < C.length; V++) {
        const [Q, K] = m(C[V][0], C[V][1]), W = this._proj([Q, K]);
        if (!W || !isFinite(W[0]) || !isFinite(W[1])) {
          A = !1, D = null;
          continue;
        }
        if (A && D) {
          const tt = W[0] - D[0], ft = W[1] - D[1];
          tt * tt + ft * ft > M * M && (I += "Z", A = !1);
        }
        A ? I += `L${W[0].toFixed(2)},${W[1].toFixed(2)}` : (I += `M${W[0].toFixed(2)},${W[1].toFixed(2)}`, A = !0), D = W;
      }
      return A && (I += "Z"), I;
    }, F = Math.min(t[0], t[t.length - 1]), G = Math.max(t[0], t[t.length - 1]), U = Math.min(n[0], n[n.length - 1]), T = Math.max(n[0], n[n.length - 1]), S = g || G - F >= 359.5 && T - U >= 179 ? { type: "Sphere" } : { type: "Polygon", coordinates: [[
      [F, T],
      [G, T],
      [G, U],
      [F, U],
      [F, T]
    ]] }, k = document.createElementNS(_, "path");
    k.setAttribute("d", this._path(S)), k.setAttribute("fill", `rgb(${d(0).join(",")})`), v.appendChild(k), p.forEach((C, I) => {
      let A = "";
      for (const V of C.polygons) A += N(V);
      if (!A) return;
      const D = document.createElementNS(_, "path");
      D.setAttribute("d", A), D.setAttribute("fill", `rgb(${d((I + 1) / E).join(",")})`), D.setAttribute("fill-rule", "evenodd"), v.appendChild(D);
    }), v.setAttribute("opacity", String(Math.max(0, Math.min(1, a))));
    let P = !1;
    for (let C = 0; C < b.length; C++) if (b[C]) {
      P = !0;
      break;
    }
    if (P) {
      const C = document.createElementNS(_, "defs"), I = document.createElementNS(_, "mask"), A = `tp-nan-${++this._nextId}`;
      I.setAttribute("id", A);
      const D = document.createElementNS(_, "path");
      D.setAttribute("d", this._path(S)), D.setAttribute("fill", "#fff"), I.appendChild(D);
      const V = (K) => K * (u.wNlon - 1) / (y - 1), Q = (K) => K * (u.wNlat - 1) / (x - 1);
      for (let K = 0; K < x - 1; K++)
        for (let W = 0; W < y - 1; W++) {
          if (!b[K * y + W]) continue;
          const [tt, ft] = m(V(W), Q(K)), [_t, vt] = m(V(W + 1), Q(K + 1)), $t = document.createElementNS(_, "path");
          $t.setAttribute("d", this._path({ type: "Polygon", coordinates: [[
            [tt, ft],
            [_t, ft],
            [_t, vt],
            [tt, vt],
            [tt, ft]
          ]] })), $t.setAttribute("fill", "#000"), I.appendChild($t);
        }
      C.appendChild(I), v.appendChild(C), v.setAttribute("mask", `url(#${A})`);
    }
    return v;
  }
  // Renders contour isolines as an SVG <g>; shared by contour() and _redrawAll()
  // so the interactive and reprojected paths can never drift apart. Geometry
  // comes from the shared contour generator — identical rings to contourf.
  _renderContourSvg(t, n, i, s) {
    const {
      levels: o = 8,
      cmap: a = null,
      color: r = "rgba(255,255,255,0.75)",
      alpha: h = 0.9,
      vmin: c = null,
      vmax: l = null,
      linewidth: f = 1.2,
      smoothFactor: d = 4,
      chaikin: u = 2
    } = s, p = We(t, n, i, {
      levels: o,
      vmin: c,
      vmax: l,
      smoothFactor: d,
      chaikin: u
    }), { rawRings: w, minV: b, range: y, toLonLat: x } = p, g = a ? Jt(a) : null, m = this._NS, E = document.createElementNS(m, "g");
    E.setAttribute("opacity", String(h));
    const _ = Math.max(100, this._w * 0.25);
    for (const v of w) {
      const M = Math.max(0, Math.min(1, (v.value - b) / y)), N = g ? `rgb(${g(M).join(",")})` : r;
      for (const F of v.polygons)
        for (const G of fs(F, p.wNlon, p.wNlat)) {
          const U = [];
          let T = [x(G[0][0], G[0][1])];
          for (let R = 0; R < G.length - 1; R++) {
            const S = x(G[R][0], G[R][1]), k = x(G[R + 1][0], G[R + 1][1]), P = this._proj(S), C = this._proj(k);
            let I = !1;
            if (P && C && isFinite(P[0]) && isFinite(P[1]) && isFinite(C[0]) && isFinite(C[1])) {
              const A = P[0] - C[0], D = P[1] - C[1];
              A * A + D * D > _ * _ && (I = !0);
            } else
              I = !0;
            I ? (U.push(T), T = [k]) : T.push(k);
          }
          T.length > 0 && U.push(T);
          for (const R of U) {
            if (R.length < 2) continue;
            const S = u > 0 ? Bn(R, u).map(([P, C]) => [P, C]) : R, k = document.createElementNS(m, "path");
            k.setAttribute("d", this._path({ type: "LineString", coordinates: S })), k.setAttribute("fill", "none"), k.setAttribute("stroke", N), k.setAttribute("stroke-width", String(f)), E.appendChild(k);
          }
        }
    }
    return E;
  }
  // ── Internals ─────────────────────────────────────────────────────────────
  /**
   * Rasterise a field to the canvas by inverting the projection pixel-by-pixel.
   * Uses an offscreen canvas at RASTER_CAP resolution, then upscales — so
   * rasterisation cost is bounded regardless of display size.
   */
  _rasterize(t, n, i, s, o, a) {
    const { get: r, nlon: h, nlat: c, minV: l, maxV: f } = t, d = f - l || 1, u = Math.round(Math.max(0, Math.min(1, o)) * 255), p = Math.min(this._w, $i), w = Math.round(p * (this._h / this._w)), b = this._w / p, y = this._h / w, x = document.createElement("canvas");
    x.width = p, x.height = w;
    const g = x.getContext("2d"), m = g.createImageData(p, w), E = m.data;
    for (let _ = 0; _ < w; _++)
      for (let v = 0; v < p; v++) {
        const M = (v + 0.5) * b, N = (_ + 0.5) * y;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [ft, _t] = this._proj.translate(), vt = this._proj.scale(), $t = M - ft, $n = N - _t;
          if ($t * $t + $n * $n > vt * vt) continue;
        }
        const F = this._proj.invert([M, N]);
        if (!F) continue;
        const [G, U] = F;
        if (!isFinite(G) || !isFinite(U)) continue;
        const T = this._proj([G, U]);
        if (T && (Math.abs(T[0] - M) > 1 || Math.abs(T[1] - N) > 1)) continue;
        const R = this._bgImageData ? this._bgImageData.width : 0, S = this._bgImageData ? this._bgImageData.height : 0, k = this._bgImageData ? this._bgImageData.data : null;
        let P = 15, C = 23, I = 42;
        if (k) {
          const ft = Math.round((G + 180) / 360 * (R - 1)), _t = Math.round((90 - U) / 180 * (S - 1));
          if (ft >= 0 && ft < R && _t >= 0 && _t < S) {
            const vt = (_t * R + ft) * 4;
            P = k[vt], C = k[vt + 1], I = k[vt + 2];
          }
        }
        const A = (_ * p + v) * 4, D = wn(G, U, n, i, r, h, c);
        if (isNaN(D)) {
          E[A] = P, E[A + 1] = C, E[A + 2] = I, E[A + 3] = k ? 255 : 0;
          continue;
        }
        let V = (D - l) / d;
        a != null && a > 1 && (V = Math.floor(V * a) / a);
        const [Q, K, W] = s(Math.max(0, Math.min(1, V))), tt = u / 255;
        E[A] = Math.round(Q * tt + P * (1 - tt)), E[A + 1] = Math.round(K * tt + C * (1 - tt)), E[A + 2] = Math.round(W * tt + I * (1 - tt)), E[A + 3] = k ? 255 : u;
      }
    g.putImageData(m, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(x, 0, 0, this._w, this._h);
  }
  _storeField(t, n, i, s) {
    this._fieldData = {
      lons: t,
      lats: n,
      get: i.get,
      nlon: i.nlon,
      nlat: i.nlat,
      minV: i.minV,
      maxV: i.maxV,
      name: s.name ?? null,
      units: s.units ?? null
    };
  }
  _drop(t) {
    var n;
    (n = t.svgGroup) == null || n.remove();
  }
  _onMove(t) {
    if (!this._tip || !this._fieldData) return;
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, s = t.clientY - n.top;
    if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
      const [x, g] = this._proj.translate(), m = this._proj.scale(), E = i - x, _ = s - g;
      if (E * E + _ * _ > m * m) {
        this._tip.style.display = "none";
        return;
      }
    }
    const o = this._proj.invert([i, s]);
    if (!o) {
      this._tip.style.display = "none";
      return;
    }
    const [a, r] = o;
    if (!isFinite(a) || !isFinite(r)) {
      this._tip.style.display = "none";
      return;
    }
    const h = this._proj([a, r]);
    if (h && (Math.abs(h[0] - i) > 1 || Math.abs(h[1] - s) > 1)) {
      this._tip.style.display = "none";
      return;
    }
    const c = this._fieldData, l = wn(a, r, c.lons, c.lats, c.get, c.nlon, c.nlat);
    if (isNaN(l)) {
      this._tip.style.display = "none";
      return;
    }
    const f = Math.abs(c.maxV - c.minV) < 2 ? 3 : 2, d = l.toFixed(f) + (c.units ? ` ${c.units}` : ""), u = c.name ? `${c.name}: ${d}` : d;
    this._tip.textContent = `${u}
Lat ${r.toFixed(2)}°  Lon ${a.toFixed(2)}°`, this._tip.style.display = "block";
    let p = i + 14, w = s - 8;
    const b = this._tip.offsetWidth, y = this._tip.offsetHeight;
    p + b > this._w && (p = i - b - 8), w + y > this._h && (w = s - y), w < 0 && (w = 4), this._tip.style.left = `${p}px`, this._tip.style.top = `${w}px`;
  }
}
function wn(e, t, n, i, s, o, a) {
  const r = (e - n[0]) / (n[o - 1] - n[0]), h = (t - i[0]) / (i[a - 1] - i[0]);
  if (r < 0 || r > 1 || h < 0 || h > 1) return NaN;
  const c = r * (o - 1), l = h * (a - 1), f = Math.max(0, Math.floor(c)), d = Math.min(f + 1, o - 1), u = Math.max(0, Math.floor(l)), p = Math.min(u + 1, a - 1), w = c - f, b = l - u, y = s(u, f), x = s(u, d), g = s(p, f), m = s(p, d);
  return isNaN(y) || isNaN(x) || isNaN(g) || isNaN(m) ? NaN : y * (1 - w) * (1 - b) + x * w * (1 - b) + g * (1 - w) * b + m * w * b;
}
function xn(e, t, n, i, s) {
  const o = e.length, a = t.length, h = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array) && !(n[0] instanceof Float64Array) ? (f, d) => n[f * o + d] : (f, d) => n[f][d];
  let c = i, l = s;
  if (c == null || l == null) {
    c = 1 / 0, l = -1 / 0;
    for (let f = 0; f < a; f++)
      for (let d = 0; d < o; d++) {
        const u = h(f, d);
        isNaN(u) || (u < c && (c = u), u > l && (l = u));
      }
  }
  return { get: h, nlon: o, nlat: a, minV: c ?? 0, maxV: l ?? 1 };
}
const Mr = 1145851988, Gr = 1179406420;
async function Tr(e) {
  const t = await As(e), n = new DataView(t);
  let i = 0;
  const s = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const a = n.getUint32(i, !0);
  if (i += 4, s !== Mr)
    throw new Error(`unpackField: unexpected magic 0x${s.toString(16)} (expected TPLD)`);
  const r = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const h = Array.from(new Float32Array(t.slice(i, i + a * 4)));
  i += a * 4;
  const c = new Float32Array(t.slice(i, i + a * o * 4));
  i += a * o * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const f = JSON.parse(Yn(new Uint8Array(t, i, l)));
  return { lons: r, lats: h, field: c, nlon: o, nlat: a, ...f };
}
async function Cr(e) {
  const t = await As(e), n = new DataView(t);
  let i = 0;
  const s = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const a = n.getUint32(i, !0);
  i += 4;
  const r = n.getUint32(i, !0);
  if (i += 4, s !== Gr)
    throw new Error(`unpackFrames: unexpected magic 0x${s.toString(16)} (expected TPLF)`);
  const h = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const c = Array.from(new Float32Array(t.slice(i, i + a * 4)));
  i += a * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const f = new Uint8Array(t, i, l), d = [];
  let u = 0;
  for (let g = 0; g < r; g++) {
    const m = f[u] | f[u + 1] << 8;
    u += 2, d.push(Yn(f.slice(u, u + m))), u += m;
  }
  i += l;
  const p = a * o, w = new Float32Array(t.slice(i, i + r * p * 4));
  i += r * p * 4;
  const b = n.getUint32(i, !0);
  i += 4;
  const y = JSON.parse(Yn(new Uint8Array(t, i, b))), x = Array.from({ length: r }, (g, m) => ({
    field: w.subarray(m * p, (m + 1) * p),
    coord_value: d[m],
    frame: m
  }));
  return { lons: h, lats: c, nlon: o, nlat: a, frames: x, ...y };
}
async function As(e) {
  const t = typeof e == "string" ? (() => {
    const s = atob(e), o = new Uint8Array(s.length);
    for (let a = 0; a < s.length; a++) o[a] = s.charCodeAt(a);
    return o;
  })() : new Uint8Array(e.buffer ?? e), n = new DecompressionStream("gzip"), i = n.writable.getWriter();
  return i.write(t), i.close(), new Response(n.readable).arrayBuffer();
}
const Yn = (e) => new TextDecoder().decode(e);
async function Ir(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const m = await fetch(e);
    if (!m.ok) throw new Error(`unpackGeoTiff: HTTP ${m.status} fetching ${e}`);
    i = await m.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const o = await (await n(i)).getImage(), a = o.getWidth(), r = o.getHeight(), [h, c, l, f] = o.getBoundingBox(), u = (await o.readRasters({ interleave: !1 }))[0], p = o.getGDALNoData(), w = (l - h) / a, b = (f - c) / r, y = Array.from({ length: a }, (m, E) => h + (E + 0.5) * w), x = Array.from({ length: r }, (m, E) => f - (E + 0.5) * b), g = new Float32Array(r * a);
  for (let m = 0; m < g.length; m++) {
    const E = u[m];
    g[m] = p !== null && E === p ? NaN : E;
  }
  return {
    lons: y,
    lats: x,
    field: g,
    nlon: a,
    nlat: r,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
function Ur(e) {
  let t = 1 / 0, n = -1 / 0;
  const i = (s) => {
    s == null || Number.isNaN(s) || (s < t && (t = s), s > n && (n = s));
  };
  if (Array.isArray(e) && Array.isArray(e[0]))
    for (const s of e) for (const o of s) i(o);
  else
    for (let s = 0; s < e.length; s++) i(e[s]);
  return !Number.isFinite(t) || !Number.isFinite(n) ? [0, 1] : t === n ? [t - 1, n + 1] : [t, n];
}
const kr = {
  width: 220,
  height: 12,
  ticks: 5,
  orientation: "horizontal",
  // 'horizontal' | 'vertical'
  position: "bottom",
  // 'bottom' | 'top' | 'left' | 'right'
  panel: !0,
  // translucent backing panel
  background: "rgba(0,0,0,0.65)",
  textColor: "#cbd5e1",
  fontSize: 11,
  scale: "linear",
  // 'linear' | 'log' | 'symlog' | 'power' | 'sqrt'
  power: 2,
  // exponent for scale='power'
  linthresh: 1,
  // linear threshold for scale='symlog'
  // Tick label formatter: function(value) => string. Overrides the default
  // fixed-decimal formatting (e.g. for hPa integers or compact K).
  format: null
};
class Ar {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...kr, ...n }, this._build(), this.update(n);
  }
  // ── scale machinery ───────────────────────────────────────────────────────
  // Data value ↔ normalized [0,1] position on the bar. Linear scales map
  // directly; non-linear scales apply their transform on top.
  _makeScale(t, n) {
    const i = this._opts, s = n - t;
    if (i.scale === "log") {
      if (t <= 0 || n <= 0)
        return console.warn("Colorbar: log scale requires vmin > 0 — falling back to linear"), { norm: (r) => (r - t) / s, inv: (r) => t + r * s };
      const o = Math.log10(t), a = Math.log10(n);
      return {
        norm: (r) => (Math.log10(r) - o) / (a - o),
        inv: (r) => Math.pow(10, o + r * (a - o))
      };
    }
    if (i.scale === "sqrt") {
      const o = Math.sqrt(Math.max(t, 0)), a = Math.sqrt(n);
      return {
        norm: (r) => (Math.sqrt(r) - o) / (a - o),
        inv: (r) => Math.pow(o + r * (a - o), 2)
      };
    }
    if (i.scale === "power") {
      const o = i.power;
      return {
        norm: (a) => (Math.pow(a, o) - Math.pow(t, o)) / (Math.pow(n, o) - Math.pow(t, o)),
        inv: (a) => Math.pow(Math.pow(t, o) + a * (Math.pow(n, o) - Math.pow(t, o)), 1 / o)
      };
    }
    if (i.scale === "symlog") {
      const o = Math.abs(i.linthresh) || 1, a = (c) => Math.sign(c) * Math.log10(1 + Math.abs(c) / o), r = a(t), h = a(n);
      return {
        norm: (c) => (a(c) - r) / (h - r),
        inv: (c) => {
          const l = r + c * (h - r), f = Math.sign(l), d = Math.abs(l);
          return f * o * (Math.pow(10, d) - 1);
        }
      };
    }
    return { norm: (o) => (o - t) / s, inv: (o) => t + o * s };
  }
  // ── DOM ───────────────────────────────────────────────────────────────────
  _build() {
    const t = this._opts;
    if (this._el.classList.add("tp-colorbar"), Object.assign(this._el.style, {
      display: "inline-flex",
      flexDirection: t.orientation === "vertical" ? "row" : "column",
      alignItems: "center",
      gap: "5px",
      pointerEvents: "none",
      padding: t.panel ? "8px 12px" : "0",
      background: t.panel ? t.background : "transparent",
      borderRadius: t.panel ? "6px" : "0",
      border: t.panel ? "1px solid rgba(255,255,255,0.14)" : "none",
      font: `${t.fontSize}px/1.4 system-ui, sans-serif`,
      color: t.textColor,
      zIndex: "100"
    }), t.position) {
      const n = {
        bottom: { bottom: "16px", left: "50%", transform: "translateX(-50%)" },
        top: { top: "16px", left: "50%", transform: "translateX(-50%)" },
        left: { left: "16px", top: "50%", transform: "translateY(-50%)" },
        right: { right: "16px", top: "50%", transform: "translateY(-50%)" }
      }[t.position];
      n && Object.assign(this._el.style, { position: "fixed", ...n });
    }
    this._canvas = document.createElement("canvas"), Object.assign(this._canvas.style, {
      borderRadius: "3px",
      border: "1px solid rgba(255,255,255,0.18)"
    }), this._el.appendChild(this._canvas), this._ticksEl = document.createElement("div"), Object.assign(this._ticksEl.style, {
      display: "flex",
      fontSize: `${t.fontSize - 1}px`
    }), this._el.appendChild(this._ticksEl), this._labelEl = document.createElement("div"), Object.assign(this._labelEl.style, {
      fontSize: `${t.fontSize}px`,
      letterSpacing: "0.02em",
      color: t.textColor,
      whiteSpace: "nowrap"
    }), this._el.appendChild(this._labelEl), this._labelEl.textContent = "", this._layout();
  }
  /** Rebuild orientation-dependent canvas/tick geometry. */
  _layout() {
    const t = this._opts, n = t.orientation === "vertical";
    Object.assign(this._el.style, {
      flexDirection: n ? "row" : "column"
    }), this._canvas.width = n ? t.height : t.width, this._canvas.height = n ? t.width : t.height, Object.assign(this._ticksEl.style, {
      justifyContent: "space-between",
      width: n ? "auto" : `${t.width}px`,
      flexDirection: n ? "column-reverse" : "row",
      height: n ? `${t.width}px` : "auto"
    }), Object.assign(this._labelEl.style, {
      writingMode: n ? "vertical-rl" : "horizontal-tb",
      transform: n ? "rotate(180deg)" : "none",
      textAlign: "center",
      alignSelf: "center",
      margin: n ? "0 0 0 4px" : "2px 0 0 0"
    }), this._labelEl.textContent && (this._labelEl.style.display = "block");
  }
  /**
   * Re-render the colorbar with new options.
   * @param {object} opts  any subset of constructor options
   */
  update(t = {}) {
    const n = { ...this._opts };
    Object.assign(this._opts, t), (n.orientation !== this._opts.orientation || n.width !== this._opts.width || n.height !== this._opts.height) && this._layout();
    const { cmap: s, vmin: o, vmax: a, label: r = "", ticks: h, orientation: c } = this._opts;
    if (s == null || o == null || a == null) return;
    const l = Jt(s), f = this._makeScale(o, a), d = this._canvas.getContext("2d"), u = this._canvas.width, p = this._canvas.height;
    d.clearRect(0, 0, u, p);
    const w = c !== "vertical", b = w ? u : p;
    for (let m = 0; m < b; m++) {
      const E = m / (b - 1), _ = w ? E : 1 - E;
      f.inv(_);
      const [v, M, N] = l(_);
      d.fillStyle = `rgb(${v},${M},${N})`, w ? d.fillRect(m, 0, 1, p) : d.fillRect(0, m, u, 1);
    }
    this._ticksEl.replaceChildren();
    const y = Math.abs(a - o) < 2 ? 2 : 1, x = Array.isArray(h) ? h : null, g = x ? x.length : typeof h == "number" ? h : 5;
    for (let m = 0; m < g; m++) {
      const E = x ? x[m] : f.inv(m / (g - 1)), _ = document.createElement("span");
      _.textContent = this._opts.format ? this._opts.format(E) : E.toFixed(y), this._ticksEl.appendChild(_);
    }
    this._labelEl.textContent = r, this._labelEl.style.display = r ? "block" : "none";
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
export {
  Ar as Colorbar,
  Nr as ColormapGroups,
  fn as Colormaps,
  _a as ContourLayer,
  jr as Features,
  Ma as FieldLayer,
  Rr as GeoMap,
  Pr as GeoSphere,
  Er as QuiverLayer,
  Ur as fieldExtent,
  Jt as resolveColormap,
  Tr as unpackField,
  Cr as unpackFrames,
  Ir as unpackGeoTiff
};
