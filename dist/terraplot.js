var hr = (e) => {
  throw TypeError(e);
};
var ai = (e, t, n) => t.has(e) || hr("Cannot " + n);
var k = (e, t, n) => (ai(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ut = (e, t, n) => t.has(e) ? hr("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), dt = (e, t, n, i) => (ai(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), Qt = (e, t, n) => (ai(e, t, "access private method"), n);
var fr = (e, t, n, i) => ({
  set _(r) {
    dt(e, t, r, n);
  },
  get _() {
    return k(e, t, i);
  }
});
import * as P from "three";
import { Controls as Ts, Vector3 as bt, MOUSE as Ae, TOUCH as Ge, Quaternion as ur, Spherical as dr, Vector2 as Ht, Ray as Cs, Plane as Is, MathUtils as So, InstancedBufferGeometry as Us, Float32BufferAttribute as pr, InstancedInterleavedBuffer as _i, InterleavedBufferAttribute as Fe, WireframeGeometry as Ds, Box3 as Bi, Sphere as xo, ShaderMaterial as Os, ShaderLib as Nn, UniformsUtils as Eo, UniformsLib as An, Mesh as Ls, Vector4 as hn, Line3 as Hs, Matrix4 as Js } from "three";
const mr = { type: "change" }, Qi = { type: "start" }, Mo = { type: "end" }, pn = new Cs(), gr = new Is(), Zs = Math.cos(70 * So.DEG2RAD), mt = new bt(), Rt = 2 * Math.PI, rt = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, ci = 1e-6;
class zs extends Ts {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = rt.NONE, this.target = new bt(), this.cursor = new bt(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: Ae.ROTATE, MIDDLE: Ae.DOLLY, RIGHT: Ae.PAN }, this.touches = { ONE: Ge.ROTATE, TWO: Ge.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new bt(), this._lastQuaternion = new ur(), this._lastTargetPosition = new bt(), this._quat = new ur().setFromUnitVectors(t.up, new bt(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new dr(), this._sphericalDelta = new dr(), this._scale = 1, this._panOffset = new bt(), this._rotateStart = new Ht(), this._rotateEnd = new Ht(), this._rotateDelta = new Ht(), this._panStart = new Ht(), this._panEnd = new Ht(), this._panDelta = new Ht(), this._dollyStart = new Ht(), this._dollyEnd = new Ht(), this._dollyDelta = new Ht(), this._dollyDirection = new bt(), this._mouse = new Ht(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = Ws.bind(this), this._onPointerDown = Ys.bind(this), this._onPointerUp = Vs.bind(this), this._onContextMenu = ta.bind(this), this._onMouseWheel = Bs.bind(this), this._onKeyDown = Qs.bind(this), this._onTouchStart = Xs.bind(this), this._onTouchMove = $s.bind(this), this._onMouseDown = qs.bind(this), this._onMouseMove = Ks.bind(this), this._interceptControlDown = ea.bind(this), this._interceptControlUp = na.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(mr), this.update(), this.state = rt.NONE;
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
    mt.copy(n).sub(this.target), mt.applyQuaternion(this._quat), this._spherical.setFromVector3(mt), this.autoRotate && this.state === rt.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, r = this.maxAzimuthAngle;
    isFinite(i) && isFinite(r) && (i < -Math.PI ? i += Rt : i > Math.PI && (i -= Rt), r < -Math.PI ? r += Rt : r > Math.PI && (r -= Rt), i <= r ? this._spherical.theta = Math.max(i, Math.min(r, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + r) / 2 ? Math.max(i, this._spherical.theta) : Math.min(r, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let o = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const s = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), o = s != this._spherical.radius;
    }
    if (mt.setFromSpherical(this._spherical), mt.applyQuaternion(this._quatInverse), n.copy(this.target).add(mt), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let s = null;
      if (this.object.isPerspectiveCamera) {
        const a = mt.length();
        s = this._clampDistance(a * this._scale);
        const l = a - s;
        this.object.position.addScaledVector(this._dollyDirection, l), this.object.updateMatrixWorld(), o = !!l;
      } else if (this.object.isOrthographicCamera) {
        const a = new bt(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const l = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), o = l !== this.object.zoom;
        const c = new bt(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(a), this.object.updateMatrixWorld(), s = mt.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      s !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position) : (pn.origin.copy(this.object.position), pn.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(pn.direction)) < Zs ? this.object.lookAt(this.target) : (gr.setFromNormalAndCoplanarPoint(this.object.up, this.target), pn.intersectPlane(gr, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const s = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), s !== this.object.zoom && (this.object.updateProjectionMatrix(), o = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, o || this._lastPosition.distanceToSquared(this.object.position) > ci || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > ci || this._lastTargetPosition.distanceToSquared(this.target) > ci ? (this.dispatchEvent(mr), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? Rt / 60 * this.autoRotateSpeed * t : Rt / 60 / 60 * this.autoRotateSpeed;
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
    mt.setFromMatrixColumn(n, 0), mt.multiplyScalar(-t), this._panOffset.add(mt);
  }
  _panUp(t, n) {
    this.screenSpacePanning === !0 ? mt.setFromMatrixColumn(n, 1) : (mt.setFromMatrixColumn(n, 0), mt.crossVectors(this.object.up, mt)), mt.multiplyScalar(t), this._panOffset.add(mt);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, n) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const r = this.object.position;
      mt.copy(r).sub(this.target);
      let o = mt.length();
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
    const i = this.domElement.getBoundingClientRect(), r = t - i.left, o = n - i.top, s = i.width, a = i.height;
    this._mouse.x = r / s * 2 - 1, this._mouse.y = -(o / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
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
    this._rotateLeft(Rt * this._rotateDelta.x / n.clientHeight), this._rotateUp(Rt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(Rt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-Rt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(Rt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-Rt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
        break;
    }
    n && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), r = 0.5 * (t.pageY + n.y);
      this._rotateStart.set(i, r);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), r = 0.5 * (t.pageY + n.y);
      this._panStart.set(i, r);
    }
  }
  _handleTouchStartDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, r = t.pageY - n.y, o = Math.sqrt(i * i + r * r);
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
      const i = this._getSecondPointerPosition(t), r = 0.5 * (t.pageX + i.x), o = 0.5 * (t.pageY + i.y);
      this._rotateEnd.set(r, o);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(Rt * this._rotateDelta.x / n.clientHeight), this._rotateUp(Rt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), r = 0.5 * (t.pageY + n.y);
      this._panEnd.set(i, r);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, r = t.pageY - n.y, o = Math.sqrt(i * i + r * r);
    this._dollyEnd.set(0, o), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const s = (t.pageX + n.x) * 0.5, a = (t.pageY + n.y) * 0.5;
    this._updateZoomParameters(s, a);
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
    n === void 0 && (n = new Ht(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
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
function Ys(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function Ws(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Vs(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Mo), this.state = rt.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function qs(e) {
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
    case Ae.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = rt.DOLLY;
      break;
    case Ae.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = rt.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = rt.ROTATE;
      }
      break;
    case Ae.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = rt.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = rt.PAN;
      }
      break;
    default:
      this.state = rt.NONE;
  }
  this.state !== rt.NONE && this.dispatchEvent(Qi);
}
function Ks(e) {
  switch (this.state) {
    case rt.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case rt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case rt.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function Bs(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== rt.NONE || (e.preventDefault(), this.dispatchEvent(Qi), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Mo));
}
function Qs(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Xs(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case Ge.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = rt.TOUCH_ROTATE;
          break;
        case Ge.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = rt.TOUCH_PAN;
          break;
        default:
          this.state = rt.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case Ge.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = rt.TOUCH_DOLLY_PAN;
          break;
        case Ge.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = rt.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = rt.NONE;
      }
      break;
    default:
      this.state = rt.NONE;
  }
  this.state !== rt.NONE && this.dispatchEvent(Qi);
}
function $s(e) {
  switch (this._trackPointer(e), this.state) {
    case rt.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case rt.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case rt.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case rt.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = rt.NONE;
  }
}
function ta(e) {
  this.enabled !== !1 && e.preventDefault();
}
function ea(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function na(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const br = new Bi(), mn = new bt();
class _o extends Us {
  /**
   * Constructs a new line segments geometry.
   */
  constructor() {
    super(), this.isLineSegmentsGeometry = !0, this.type = "LineSegmentsGeometry";
    const t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], n = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], i = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
    this.setIndex(i), this.setAttribute("position", new pr(t, 3)), this.setAttribute("uv", new pr(n, 2));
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
    const i = new _i(n, 6, 1);
    return this.setAttribute("instanceStart", new Fe(i, 3, 0)), this.setAttribute("instanceEnd", new Fe(i, 3, 3)), this.instanceCount = this.attributes.instanceStart.count, this.computeBoundingBox(), this.computeBoundingSphere(), this;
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
    const i = new _i(n, 6, 1);
    return this.setAttribute("instanceColorStart", new Fe(i, 3, 0)), this.setAttribute("instanceColorEnd", new Fe(i, 3, 3)), this;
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
    return this.fromWireframeGeometry(new Ds(t.geometry)), this;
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
    this.boundingBox === null && (this.boundingBox = new Bi());
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    t !== void 0 && n !== void 0 && (this.boundingBox.setFromBufferAttribute(t), br.setFromBufferAttribute(n), this.boundingBox.union(br));
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new xo()), this.boundingBox === null && this.computeBoundingBox();
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    if (t !== void 0 && n !== void 0) {
      const i = this.boundingSphere.center;
      this.boundingBox.getCenter(i);
      let r = 0;
      for (let o = 0, s = t.count; o < s; o++)
        mn.fromBufferAttribute(t, o), r = Math.max(r, i.distanceToSquared(mn)), mn.fromBufferAttribute(n, o), r = Math.max(r, i.distanceToSquared(mn));
      this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.", this);
    }
  }
  toJSON() {
  }
}
An.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new Ht(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 }
  // todo FIX - maybe change to totalSize
};
Nn.line = {
  uniforms: Eo.merge([
    An.common,
    An.fog,
    An.line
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
class ko extends Os {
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
      uniforms: Eo.clone(Nn.line.uniforms),
      vertexShader: Nn.line.vertexShader,
      fragmentShader: Nn.line.fragmentShader,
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
const li = new hn(), yr = new bt(), wr = new bt(), xt = new hn(), Et = new hn(), Xt = new hn(), hi = new bt(), fi = new Js(), Mt = new Hs(), vr = new bt(), gn = new Bi(), bn = new xo(), $t = new hn();
let ee, xe;
function Sr(e, t, n) {
  return $t.set(0, 0, -t, 1).applyMatrix4(e.projectionMatrix), $t.multiplyScalar(1 / $t.w), $t.x = xe / n.width, $t.y = xe / n.height, $t.applyMatrix4(e.projectionMatrixInverse), $t.multiplyScalar(1 / $t.w), Math.abs(Math.max($t.x, $t.y));
}
function ia(e, t) {
  const n = e.matrixWorld, i = e.geometry, r = i.attributes.instanceStart, o = i.attributes.instanceEnd, s = Math.min(i.instanceCount, r.count);
  for (let a = 0, l = s; a < l; a++) {
    Mt.start.fromBufferAttribute(r, a), Mt.end.fromBufferAttribute(o, a), Mt.applyMatrix4(n);
    const c = new bt(), h = new bt();
    ee.distanceSqToSegment(Mt.start, Mt.end, h, c), h.distanceTo(c) < xe * 0.5 && t.push({
      point: h,
      pointOnLine: c,
      distance: ee.origin.distanceTo(h),
      object: e,
      face: null,
      faceIndex: a,
      uv: null,
      uv1: null
    });
  }
}
function ra(e, t, n) {
  const i = t.projectionMatrix, o = e.material.resolution, s = e.matrixWorld, a = e.geometry, l = a.attributes.instanceStart, c = a.attributes.instanceEnd, h = Math.min(a.instanceCount, l.count), f = -t.near;
  ee.at(1, Xt), Xt.w = 1, Xt.applyMatrix4(t.matrixWorldInverse), Xt.applyMatrix4(i), Xt.multiplyScalar(1 / Xt.w), Xt.x *= o.x / 2, Xt.y *= o.y / 2, Xt.z = 0, hi.copy(Xt), fi.multiplyMatrices(t.matrixWorldInverse, s);
  for (let u = 0, p = h; u < p; u++) {
    if (xt.fromBufferAttribute(l, u), Et.fromBufferAttribute(c, u), xt.w = 1, Et.w = 1, xt.applyMatrix4(fi), Et.applyMatrix4(fi), xt.z > f && Et.z > f)
      continue;
    if (xt.z > f) {
      const y = xt.z - Et.z, w = (xt.z - f) / y;
      xt.lerp(Et, w);
    } else if (Et.z > f) {
      const y = Et.z - xt.z, w = (Et.z - f) / y;
      Et.lerp(xt, w);
    }
    xt.applyMatrix4(i), Et.applyMatrix4(i), xt.multiplyScalar(1 / xt.w), Et.multiplyScalar(1 / Et.w), xt.x *= o.x / 2, xt.y *= o.y / 2, Et.x *= o.x / 2, Et.y *= o.y / 2, Mt.start.copy(xt), Mt.start.z = 0, Mt.end.copy(Et), Mt.end.z = 0;
    const g = Mt.closestPointToPointParameter(hi, !0);
    Mt.at(g, vr);
    const b = So.lerp(xt.z, Et.z, g), m = b >= -1 && b <= 1, S = hi.distanceTo(vr) < xe * 0.5;
    if (m && S) {
      Mt.start.fromBufferAttribute(l, u), Mt.end.fromBufferAttribute(c, u), Mt.start.applyMatrix4(s), Mt.end.applyMatrix4(s);
      const y = new bt(), w = new bt();
      ee.distanceSqToSegment(Mt.start, Mt.end, w, y), n.push({
        point: w,
        pointOnLine: y,
        distance: ee.origin.distanceTo(w),
        object: e,
        face: null,
        faceIndex: u,
        uv: null,
        uv1: null
      });
    }
  }
}
class oa extends Ls {
  /**
   * Constructs a new wide line.
   *
   * @param {LineSegmentsGeometry} [geometry] - The line geometry.
   * @param {LineMaterial} [material] - The line material.
   */
  constructor(t = new _o(), n = new ko({ color: Math.random() * 16777215 })) {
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
    const t = this.geometry, n = t.attributes.instanceStart, i = t.attributes.instanceEnd, r = new Float32Array(2 * n.count);
    for (let s = 0, a = 0, l = n.count; s < l; s++, a += 2)
      yr.fromBufferAttribute(n, s), wr.fromBufferAttribute(i, s), r[a] = a === 0 ? 0 : r[a - 1], r[a + 1] = r[a] + yr.distanceTo(wr);
    const o = new _i(r, 2, 1);
    return t.setAttribute("instanceDistanceStart", new Fe(o, 1, 0)), t.setAttribute("instanceDistanceEnd", new Fe(o, 1, 1)), this;
  }
  /**
   * Computes intersection points between a casted ray and this instance.
   *
   * @param {Raycaster} raycaster - The raycaster.
   * @param {Array<Object>} intersects - The target array that holds the intersection points.
   */
  raycast(t, n) {
    const i = this.material.worldUnits, r = t.camera;
    r === null && !i && console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');
    const o = t.params.Line2 !== void 0 && t.params.Line2.threshold || 0;
    ee = t.ray;
    const s = this.matrixWorld, a = this.geometry, l = this.material;
    xe = l.linewidth + o, a.boundingSphere === null && a.computeBoundingSphere(), bn.copy(a.boundingSphere).applyMatrix4(s);
    let c;
    if (i)
      c = xe * 0.5;
    else {
      const f = Math.max(r.near, bn.distanceToPoint(ee.origin));
      c = Sr(r, f, l.resolution);
    }
    if (bn.radius += c, ee.intersectsSphere(bn) === !1)
      return;
    a.boundingBox === null && a.computeBoundingBox(), gn.copy(a.boundingBox).applyMatrix4(s);
    let h;
    if (i)
      h = xe * 0.5;
    else {
      const f = Math.max(r.near, gn.distanceToPoint(ee.origin));
      h = Sr(r, f, l.resolution);
    }
    gn.expandByScalar(h), ee.intersectsBox(gn) !== !1 && (i ? ia(this, n) : ra(this, r, n));
  }
  onBeforeRender(t) {
    const n = this.material.uniforms;
    n && n.resolution && (t.getViewport(li), this.material.uniforms.resolution.value.set(li.z, li.w));
  }
}
function z(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
  return n;
}
function Y(e) {
  return (t) => {
    const n = Math.max(0, Math.min(1, t)) * 255, i = Math.floor(n), r = n - i, o = Math.min(i + 1, 255);
    return [
      Math.round(e[i * 3] * (1 - r) + e[o * 3] * r),
      Math.round(e[i * 3 + 1] * (1 - r) + e[o * 3 + 1] * r),
      Math.round(e[i * 3 + 2] * (1 - r) + e[o * 3 + 2] * r)
    ];
  };
}
const ui = {
  algae: Y(z("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: Y(z("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: Y(z("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: Y(z("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: Y(z("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: Y(z("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: Y(z("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: Y(z("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: Y(z("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: Y(z("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: Y(z("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: Y(z("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: Y(z("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: Y(z("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: Y(z("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: Y(z("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: Y(z("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: Y(z("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: Y(z("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: Y(z("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: Y(z("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: Y(z("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: Y(z("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: Y(z("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: Y(z("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: Y(z("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: Y(z("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: Y(z("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: Y(z("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: Y(z("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: Y(z("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: Y(z("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: Y(z("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: Y(z("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: Y(z("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: Y(z("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: Y(z("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: Y(z("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: Y(z("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: Y(z("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: Y(z("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: Y(z("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: Y(z("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: Y(z("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function At(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function Xi(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function Go(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function fn() {
}
var en = 0.7, In = 1 / en, Pe = "\\s*([+-]?\\d+)\\s*", nn = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", re = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", sa = /^#([0-9a-f]{3,8})$/, aa = new RegExp(`^rgb\\(${Pe},${Pe},${Pe}\\)$`), ca = new RegExp(`^rgb\\(${re},${re},${re}\\)$`), la = new RegExp(`^rgba\\(${Pe},${Pe},${Pe},${nn}\\)$`), ha = new RegExp(`^rgba\\(${re},${re},${re},${nn}\\)$`), fa = new RegExp(`^hsl\\(${nn},${re},${re}\\)$`), ua = new RegExp(`^hsla\\(${nn},${re},${re},${nn}\\)$`), xr = {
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
Xi(fn, $i, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: Er,
  // Deprecated! Use color.formatHex.
  formatHex: Er,
  formatHex8: da,
  formatHsl: pa,
  formatRgb: Mr,
  toString: Mr
});
function Er() {
  return this.rgb().formatHex();
}
function da() {
  return this.rgb().formatHex8();
}
function pa() {
  return Fo(this).formatHsl();
}
function Mr() {
  return this.rgb().formatRgb();
}
function $i(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = sa.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? _r(t) : n === 3 ? new Tt(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? yn(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? yn(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = aa.exec(e)) ? new Tt(t[1], t[2], t[3], 1) : (t = ca.exec(e)) ? new Tt(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = la.exec(e)) ? yn(t[1], t[2], t[3], t[4]) : (t = ha.exec(e)) ? yn(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = fa.exec(e)) ? Fr(t[1], t[2] / 100, t[3] / 100, 1) : (t = ua.exec(e)) ? Fr(t[1], t[2] / 100, t[3] / 100, t[4]) : xr.hasOwnProperty(e) ? _r(xr[e]) : e === "transparent" ? new Tt(NaN, NaN, NaN, 0) : null;
}
function _r(e) {
  return new Tt(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function yn(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new Tt(e, t, n, i);
}
function ma(e) {
  return e instanceof fn || (e = $i(e)), e ? (e = e.rgb(), new Tt(e.r, e.g, e.b, e.opacity)) : new Tt();
}
function Un(e, t, n, i) {
  return arguments.length === 1 ? ma(e) : new Tt(e, t, n, i ?? 1);
}
function Tt(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
Xi(Tt, Un, Go(fn, {
  brighter(e) {
    return e = e == null ? In : Math.pow(In, e), new Tt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? en : Math.pow(en, e), new Tt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new Tt(Ee(this.r), Ee(this.g), Ee(this.b), Dn(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: kr,
  // Deprecated! Use color.formatHex.
  formatHex: kr,
  formatHex8: ga,
  formatRgb: Gr,
  toString: Gr
}));
function kr() {
  return `#${be(this.r)}${be(this.g)}${be(this.b)}`;
}
function ga() {
  return `#${be(this.r)}${be(this.g)}${be(this.b)}${be((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Gr() {
  const e = Dn(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${Ee(this.r)}, ${Ee(this.g)}, ${Ee(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Dn(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Ee(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function be(e) {
  return e = Ee(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Fr(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new qt(e, t, n, i);
}
function Fo(e) {
  if (e instanceof qt) return new qt(e.h, e.s, e.l, e.opacity);
  if (e instanceof fn || (e = $i(e)), !e) return new qt();
  if (e instanceof qt) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, r = Math.min(t, n, i), o = Math.max(t, n, i), s = NaN, a = o - r, l = (o + r) / 2;
  return a ? (t === o ? s = (n - i) / a + (n < i) * 6 : n === o ? s = (i - t) / a + 2 : s = (t - n) / a + 4, a /= l < 0.5 ? o + r : 2 - o - r, s *= 60) : a = l > 0 && l < 1 ? 0 : s, new qt(s, a, l, e.opacity);
}
function ba(e, t, n, i) {
  return arguments.length === 1 ? Fo(e) : new qt(e, t, n, i ?? 1);
}
function qt(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
Xi(qt, ba, Go(fn, {
  brighter(e) {
    return e = e == null ? In : Math.pow(In, e), new qt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? en : Math.pow(en, e), new qt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, r = 2 * n - i;
    return new Tt(
      di(e >= 240 ? e - 240 : e + 120, r, i),
      di(e, r, i),
      di(e < 120 ? e + 240 : e - 120, r, i),
      this.opacity
    );
  },
  clamp() {
    return new qt(jr(this.h), wn(this.s), wn(this.l), Dn(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Dn(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${jr(this.h)}, ${wn(this.s) * 100}%, ${wn(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function jr(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function wn(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function di(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function ya(e, t, n, i, r) {
  var o = e * e, s = o * e;
  return ((1 - 3 * e + 3 * o - s) * t + (4 - 6 * o + 3 * s) * n + (1 + 3 * e + 3 * o - 3 * s) * i + s * r) / 6;
}
function wa(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), r = e[i], o = e[i + 1], s = i > 0 ? e[i - 1] : 2 * r - o, a = i < t - 1 ? e[i + 2] : 2 * o - r;
    return ya((n - i / t) * t, s, r, o, a);
  };
}
const jo = (e) => () => e;
function va(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function Sa(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function xa(e) {
  return (e = +e) == 1 ? No : function(t, n) {
    return n - t ? Sa(t, n, e) : jo(isNaN(t) ? n : t);
  };
}
function No(e, t) {
  var n = t - e;
  return n ? va(e, n) : jo(isNaN(e) ? t : e);
}
(function e(t) {
  var n = xa(t);
  function i(r, o) {
    var s = n((r = Un(r)).r, (o = Un(o)).r), a = n(r.g, o.g), l = n(r.b, o.b), c = No(r.opacity, o.opacity);
    return function(h) {
      return r.r = s(h), r.g = a(h), r.b = l(h), r.opacity = c(h), r + "";
    };
  }
  return i.gamma = e, i;
})(1);
function Ea(e) {
  return function(t) {
    var n = t.length, i = new Array(n), r = new Array(n), o = new Array(n), s, a;
    for (s = 0; s < n; ++s)
      a = Un(t[s]), i[s] = a.r || 0, r[s] = a.g || 0, o[s] = a.b || 0;
    return i = e(i), r = e(r), o = e(o), a.opacity = 1, function(l) {
      return a.r = i(l), a.g = r(l), a.b = o(l), a + "";
    };
  };
}
var Ma = Ea(wa);
const Wt = (e) => Ma(e[e.length - 1]);
var _a = new Array(3).concat(
  "d8b365f5f5f55ab4ac",
  "a6611adfc27d80cdc1018571",
  "a6611adfc27df5f5f580cdc1018571",
  "8c510ad8b365f6e8c3c7eae55ab4ac01665e",
  "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e",
  "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e",
  "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e",
  "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30",
  "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30"
).map(At);
const Nr = Wt(_a);
var ka = new Array(3).concat(
  "ef8a62f7f7f767a9cf",
  "ca0020f4a58292c5de0571b0",
  "ca0020f4a582f7f7f792c5de0571b0",
  "b2182bef8a62fddbc7d1e5f067a9cf2166ac",
  "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac",
  "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac",
  "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac",
  "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061",
  "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061"
).map(At);
const Ar = Wt(ka);
var Ga = new Array(3).concat(
  "fc8d59ffffbf91bfdb",
  "d7191cfdae61abd9e92c7bb6",
  "d7191cfdae61ffffbfabd9e92c7bb6",
  "d73027fc8d59fee090e0f3f891bfdb4575b4",
  "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4",
  "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4",
  "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4",
  "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695",
  "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695"
).map(At);
const Pr = Wt(Ga);
var Fa = new Array(3).concat(
  "fc8d59ffffbf99d594",
  "d7191cfdae61abdda42b83ba",
  "d7191cfdae61ffffbfabdda42b83ba",
  "d53e4ffc8d59fee08be6f59899d5943288bd",
  "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd",
  "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd",
  "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd",
  "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2",
  "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2"
).map(At);
const Rr = Wt(Fa);
var ja = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(At);
const Na = Wt(ja);
var Aa = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(At);
const Pa = Wt(Aa);
var Ra = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(At);
const Ta = Wt(Ra);
var Ca = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(At);
const Ia = Wt(Ca);
var Ua = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(At);
const Da = Wt(Ua);
var Oa = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(At);
const La = Wt(Oa);
var Ha = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(At);
const Ja = Wt(Ha);
var Za = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(At);
const za = Wt(Za);
function ii(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const Ya = ii(At("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var Wa = ii(At("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), Va = ii(At("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), qa = ii(At("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function Ao(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function Gt(e) {
  return (t) => Ao(e(Math.max(0, Math.min(1, t))));
}
function vn(e) {
  return (t) => Ao(e(1 - Math.max(0, Math.min(1, t))));
}
const pi = {
  // Perceptually uniform sequential
  viridis: Gt(Ya),
  plasma: Gt(qa),
  inferno: Gt(Va),
  magma: Gt(Wa),
  // Diverging — most useful for anomalies
  RdYlBu: Gt(Pr),
  RdYlBu_r: vn(Pr),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: Gt(Ar),
  RdBu_r: vn(Ar),
  BrBG: Gt(Nr),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: vn(Nr),
  Spectral: Gt(Rr),
  Spectral_r: vn(Rr),
  // Sequential multi-hue
  BuPu: Gt(Na),
  YlGnBu: Gt(Ia),
  // good for precip
  PuBuGn: Gt(Ta),
  // good for SST
  OrRd: Gt(Pa),
  YlOrRd: Gt(Da),
  Blues: Gt(La),
  Greens: Gt(Ja),
  Greys: Gt(za)
  // cloud cover, wind speed
}, Ah = [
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
function Kt(e) {
  if (typeof e == "function") return e;
  if (typeof e == "string") {
    if (pi[e]) return pi[e];
    if (ui[e]) return ui[e];
    const t = [...Object.keys(pi), ...Object.keys(ui)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
function Ka(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function Ba(e, t) {
  let n, i;
  if (t === void 0)
    for (const r of e)
      r != null && (n === void 0 ? r >= r && (n = i = r) : (n > r && (n = r), i < r && (i = r)));
  else {
    let r = -1;
    for (let o of e)
      (o = t(o, ++r, e)) != null && (n === void 0 ? o >= o && (n = i = o) : (n > o && (n = o), i < o && (i = o)));
  }
  return [n, i];
}
class de {
  constructor() {
    this._partials = new Float64Array(32), this._n = 0;
  }
  add(t) {
    const n = this._partials;
    let i = 0;
    for (let r = 0; r < this._n && r < 32; r++) {
      const o = n[r], s = t + o, a = Math.abs(t) < Math.abs(o) ? t - (s - o) : o - (s - t);
      a && (n[i++] = a), t = s;
    }
    return n[i] = t, this._n = i + 1, this;
  }
  valueOf() {
    const t = this._partials;
    let n = this._n, i, r, o, s = 0;
    if (n > 0) {
      for (s = t[--n]; n > 0 && (i = s, r = t[--n], s = i + r, o = r - (s - i), !o); )
        ;
      n > 0 && (o < 0 && t[n - 1] < 0 || o > 0 && t[n - 1] > 0) && (r = o * 2, i = s + r, r == i - s && (s = i));
    }
    return s;
  }
}
const Qa = Math.sqrt(50), Xa = Math.sqrt(10), $a = Math.sqrt(2);
function On(e, t, n) {
  const i = (t - e) / Math.max(0, n), r = Math.floor(Math.log10(i)), o = i / Math.pow(10, r), s = o >= Qa ? 10 : o >= Xa ? 5 : o >= $a ? 2 : 1;
  let a, l, c;
  return r < 0 ? (c = Math.pow(10, -r) / s, a = Math.round(e * c), l = Math.round(t * c), a / c < e && ++a, l / c > t && --l, c = -c) : (c = Math.pow(10, r) * s, a = Math.round(e / c), l = Math.round(t / c), a * c < e && ++a, l * c > t && --l), l < a && 0.5 <= n && n < 2 ? On(e, t, n * 2) : [a, l, c];
}
function tc(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [r, o, s] = i ? On(t, e, n) : On(e, t, n);
  if (!(o >= r)) return [];
  const a = o - r + 1, l = new Array(a);
  if (i)
    if (s < 0) for (let c = 0; c < a; ++c) l[c] = (o - c) / -s;
    else for (let c = 0; c < a; ++c) l[c] = (o - c) * s;
  else if (s < 0) for (let c = 0; c < a; ++c) l[c] = (r + c) / -s;
  else for (let c = 0; c < a; ++c) l[c] = (r + c) * s;
  return l;
}
function ec(e, t, n) {
  return t = +t, e = +e, n = +n, On(e, t, n)[2];
}
function nc(e, t, n) {
  let i;
  for (; ; ) {
    const r = ec(e, t, n);
    if (r === i || r === 0 || !isFinite(r))
      return [e, t];
    r > 0 ? (e = Math.floor(e / r) * r, t = Math.ceil(t / r) * r) : r < 0 && (e = Math.ceil(e * r) / r, t = Math.floor(t * r) / r), i = r;
  }
}
function ic(e) {
  return Math.max(1, Math.ceil(Math.log(Ka(e)) / Math.LN2) + 1);
}
function* rc(e) {
  for (const t of e)
    yield* t;
}
function tr(e) {
  return Array.from(rc(e));
}
function je(e, t, n) {
  e = +e, t = +t, n = (r = arguments.length) < 2 ? (t = e, e = 0, 1) : r < 3 ? 1 : +n;
  for (var i = -1, r = Math.max(0, Math.ceil((t - e) / n)) | 0, o = new Array(r); ++i < r; )
    o[i] = e + i * n;
  return o;
}
var oc = Array.prototype, sc = oc.slice;
function ac(e, t) {
  return e - t;
}
function cc(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const Tr = (e) => () => e;
function lc(e, t) {
  for (var n = -1, i = t.length, r; ++n < i; ) if (r = hc(e, t[n])) return r;
  return 0;
}
function hc(e, t) {
  for (var n = t[0], i = t[1], r = -1, o = 0, s = e.length, a = s - 1; o < s; a = o++) {
    var l = e[o], c = l[0], h = l[1], f = e[a], u = f[0], p = f[1];
    if (fc(l, f, t)) return 0;
    h > i != p > i && n < (u - c) * (i - h) / (p - h) + c && (r = -r);
  }
  return r;
}
function fc(e, t, n) {
  var i;
  return uc(e, t, n) && dc(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function uc(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function dc(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function pc() {
}
var oe = [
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
function mc() {
  var e = 1, t = 1, n = ic, i = l;
  function r(c) {
    var h = n(c);
    if (Array.isArray(h))
      h = h.slice().sort(ac);
    else {
      const f = Ba(c, gc);
      for (h = tc(...nc(f[0], f[1], h), h); h[h.length - 1] >= f[1]; ) h.pop();
      for (; h[1] < f[0]; ) h.shift();
    }
    return h.map((f) => o(c, f));
  }
  function o(c, h) {
    const f = h == null ? NaN : +h;
    if (isNaN(f)) throw new Error(`invalid value: ${h}`);
    var u = [], p = [];
    return s(c, f, function(d) {
      i(d, c, f), cc(d) > 0 ? u.push([d]) : p.push(d);
    }), p.forEach(function(d) {
      for (var g = 0, b = u.length, m; g < b; ++g)
        if (lc((m = u[g])[0], d) !== -1) {
          m.push(d);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: h,
      coordinates: u
    };
  }
  function s(c, h, f) {
    var u = new Array(), p = new Array(), d, g, b, m, S, y;
    for (d = g = -1, m = me(c[0], h), oe[m << 1].forEach(w); ++d < e - 1; )
      b = m, m = me(c[d + 1], h), oe[b | m << 1].forEach(w);
    for (oe[m << 0].forEach(w); ++g < t - 1; ) {
      for (d = -1, m = me(c[g * e + e], h), S = me(c[g * e], h), oe[m << 1 | S << 2].forEach(w); ++d < e - 1; )
        b = m, m = me(c[g * e + e + d + 1], h), y = S, S = me(c[g * e + d + 1], h), oe[b | m << 1 | S << 2 | y << 3].forEach(w);
      oe[m | S << 3].forEach(w);
    }
    for (d = -1, S = c[g * e] >= h, oe[S << 2].forEach(w); ++d < e - 1; )
      y = S, S = me(c[g * e + d + 1], h), oe[S << 2 | y << 3].forEach(w);
    oe[S << 3].forEach(w);
    function w(v) {
      var M = [v[0][0] + d, v[0][1] + g], x = [v[1][0] + d, v[1][1] + g], E = a(M), j = a(x), G, F;
      (G = p[E]) ? (F = u[j]) ? (delete p[G.end], delete u[F.start], G === F ? (G.ring.push(x), f(G.ring)) : u[G.start] = p[F.end] = { start: G.start, end: F.end, ring: G.ring.concat(F.ring) }) : (delete p[G.end], G.ring.push(x), p[G.end = j] = G) : (G = u[j]) ? (F = p[E]) ? (delete u[G.start], delete p[F.end], G === F ? (G.ring.push(x), f(G.ring)) : u[F.start] = p[G.end] = { start: F.start, end: G.end, ring: F.ring.concat(G.ring) }) : (delete u[G.start], G.ring.unshift(M), u[G.start = E] = G) : u[E] = p[j] = { start: E, end: j, ring: [M, x] };
    }
  }
  function a(c) {
    return c[0] * 2 + c[1] * (e + 1) * 4;
  }
  function l(c, h, f) {
    c.forEach(function(u) {
      var p = u[0], d = u[1], g = p | 0, b = d | 0, m = mi(h[b * e + g]);
      p > 0 && p < e && g === p && (u[0] = Cr(p, mi(h[b * e + g - 1]), m, f)), d > 0 && d < t && b === d && (u[1] = Cr(d, mi(h[(b - 1) * e + g]), m, f));
    });
  }
  return r.contour = o, r.size = function(c) {
    if (!arguments.length) return [e, t];
    var h = Math.floor(c[0]), f = Math.floor(c[1]);
    if (!(h >= 0 && f >= 0)) throw new Error("invalid size");
    return e = h, t = f, r;
  }, r.thresholds = function(c) {
    return arguments.length ? (n = typeof c == "function" ? c : Array.isArray(c) ? Tr(sc.call(c)) : Tr(c), r) : n;
  }, r.smooth = function(c) {
    return arguments.length ? (i = c ? l : pc, r) : i === l;
  }, r;
}
function gc(e) {
  return isFinite(e) ? e : NaN;
}
function me(e, t) {
  return e == null ? !1 : +e >= t;
}
function mi(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function Cr(e, t, n, i) {
  const r = i - t, o = n - t, s = isFinite(r) || isFinite(o) ? r / o : Math.sign(r) / Math.sign(o);
  return isNaN(s) ? e : e + s - 0.5;
}
function bc(e, t, n) {
  if (!Array.isArray(e[0]) && !(e[0] instanceof Float32Array) && !(e[0] instanceof Float64Array)) return e instanceof Float32Array ? e : new Float32Array(e);
  const r = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let s = 0; s < n; s++)
      r[o * n + s] = e[o][s];
  return r;
}
function yc(e, t, n, i) {
  const r = (t - 1) * i + 1, o = (n - 1) * i + 1, s = new Float32Array(r * o);
  for (let a = 0; a < r; a++) {
    const l = a / i, c = Math.min(Math.floor(l), t - 2), h = l - c;
    for (let f = 0; f < o; f++) {
      const u = f / i, p = Math.min(Math.floor(u), n - 2), d = u - p;
      s[a * o + f] = e[c * n + p] * (1 - d) * (1 - h) + e[c * n + (p + 1)] * d * (1 - h) + e[(c + 1) * n + p] * (1 - d) * h + e[(c + 1) * n + (p + 1)] * d * h;
    }
  }
  return { field: s, nlat: r, nlon: o };
}
function er(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let r = 0; r < t; r++) {
    const o = [], s = n.length - 1;
    for (let a = 0; a < s; a++) {
      const [l, c] = n[a], [h, f] = n[a + 1];
      o.push([0.75 * l + 0.25 * h, 0.75 * c + 0.25 * f]), o.push([0.25 * l + 0.75 * h, 0.25 * c + 0.75 * f]);
    }
    i && o.push(o[0]), n = o;
  }
  return n;
}
function wc(e, t, n) {
  if (Array.isArray(e)) return e;
  const i = n - t || 1, r = Math.max(2, e | 0);
  return Array.from({ length: r - 1 }, (o, s) => t + (s + 1) / r * i);
}
function Ln(e, t, n, {
  levels: i = 12,
  vmin: r = null,
  vmax: o = null,
  smoothFactor: s = 4,
  chaikin: a = 2
} = {}) {
  const l = e.length, c = t.length, h = bc(n, c, l);
  let f = r, u = o;
  if (f == null || u == null) {
    f = 1 / 0, u = -1 / 0;
    for (let N = 0; N < h.length; N++) {
      const A = h[N];
      Number.isNaN(A) || (A < f && (f = A), A > u && (u = A));
    }
  }
  const p = u - f || 1, d = wc(i, f, u), g = (e[l - 1] - e[0]) / (l - 1), b = l > 3 && Math.abs(g) > 1e-9 && e[0] + 360 - e[l - 1] <= Math.abs(g) * 1.5 + 1e-6, m = f - p, S = new Uint8Array(h.length), y = new Float32Array(h.length);
  for (let N = 0; N < h.length; N++) {
    const A = h[N];
    Number.isNaN(A) ? (S[N] = 1, y[N] = m) : y[N] = A;
  }
  let w = y, v = l;
  const M = S;
  if (b) {
    w = new Float32Array(c * (l + 1));
    for (let N = 0; N < c; N++) {
      for (let A = 0; A < l; A++) w[N * (l + 1) + A] = y[N * l + A];
      w[N * (l + 1) + l] = y[N * l];
    }
    v = l + 1;
  }
  let x = w, E = v, j = c;
  s > 1 && ({ field: x, nlon: E, nlat: j } = yc(w, c, v, s));
  const F = mc().size([E, j]).thresholds(d)(x).map((N) => ({ value: N.value, polygons: N.coordinates.flat() })), R = F.map((N) => ({
    value: N.value,
    polygons: a > 0 ? N.polygons.map((A) => er(A, a)) : N.polygons
  })), I = b ? 360 : e[l - 1] - e[0], C = t[c - 1] - t[0];
  return {
    minV: f,
    maxV: u,
    range: p,
    thresholds: d,
    cyclic: b,
    rings: R,
    rawRings: F,
    nanMask: M,
    nlon: l,
    nlat: c,
    wNlon: E,
    wNlat: j,
    toLonLat: (N, A) => [
      e[0] + N / (E - 1) * I,
      t[0] + A / (j - 1) * C
    ]
  };
}
function Po(e, t, n, i) {
  const o = (l, c) => l < 0.01 || l > c - 0.01, s = [];
  let a = [e[0]];
  for (let l = 0; l < e.length - 1; l++) {
    const [c, h] = e[l], [f, u] = e[l + 1], p = o(c, t) && o(f, t) && Math.abs(c - f) < 0.01, d = o(h, n) && o(u, n) && Math.abs(h - u) < 0.01;
    if (p || d) {
      a.length > 1 && s.push(a), a = [e[l + 1]];
      continue;
    }
    a.push(e[l + 1]);
  }
  return a.length > 1 && s.push(a), s;
}
const Vt = 1024, ce = 512;
class vc {
  constructor(t, n, i, r, o) {
    const {
      cmap: s = "viridis",
      alpha: a = 0.7,
      levels: l = null,
      // null = smooth (pcolormesh), integer = banded (contourf)
      vmin: c = null,
      vmax: h = null,
      zorder: f = 0
    } = r, u = Kt(s), p = l != null && l > 1 ? xc(t, n, i, { colorFn: u, alpha: a, levels: l, vmin: c, vmax: h }) : Sc(t, n, i, { colorFn: u, alpha: a, levels: null, vmin: c, vmax: h }), d = o * (1.003 + f * 2e-3);
    this.mesh = new P.Mesh(
      new P.SphereGeometry(d, 72, 36),
      new P.MeshBasicMaterial({ map: p, transparent: !0, depthWrite: !1 })
    ), this._texture = p;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function Sc(e, t, n, { colorFn: i, alpha: r, levels: o, vmin: s, vmax: a }) {
  const l = e.length, c = t.length, f = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array || n[0] instanceof Float64Array) ? (x, E) => n[x * l + E] : (x, E) => n[x][E];
  let u = s, p = a;
  if (u == null || p == null) {
    u = 1 / 0, p = -1 / 0;
    for (let x = 0; x < c; x++)
      for (let E = 0; E < l; E++) {
        const j = f(x, E);
        !isNaN(j) && j < u && (u = j), !isNaN(j) && j > p && (p = j);
      }
  }
  const d = p - u || 1, g = (e[l - 1] - e[0]) / (l - 1), b = l > 3 && Math.abs(g) > 1e-9 && e[0] + 360 - e[l - 1] <= Math.abs(g) * 1.5 + 1e-6, m = e[0];
  e[l - 1], Math.min(t[0], t[c - 1]), Math.max(t[0], t[c - 1]);
  const S = document.createElement("canvas");
  S.width = Vt, S.height = ce;
  const y = S.getContext("2d"), w = y.createImageData(Vt, ce), v = w.data, M = Math.round(Math.max(0, Math.min(1, r)) * 255);
  for (let x = 0; x < ce; x++)
    for (let E = 0; E < Vt; E++) {
      const j = -180 + (E + 0.5) / Vt * 360, G = 90 - (x + 0.5) / ce * 180, F = (j - m) / g, R = (G - t[0]) / ((t[c - 1] - t[0]) / (c - 1));
      if (R < -1e-6 || R > c - 1 + 1e-6 || !b && (F < -1e-6 || F > l - 1 + 1e-6))
        continue;
      let I = F;
      b && (I = (F % l + l) % l);
      const C = Math.max(0, Math.floor(I)), _ = Math.min(C + 1, l - 1), N = Math.max(0, Math.floor(R)), A = Math.min(N + 1, c - 1), T = I - C, U = R - N, L = f(N, C), H = f(N, _), X = f(A, C), it = f(A, _), $ = (x * Vt + E) * 4;
      if (isNaN(L) || isNaN(H) || isNaN(X) || isNaN(it)) {
        v[$ + 3] = 0;
        continue;
      }
      let st = (L * (1 - T) * (1 - U) + H * T * (1 - U) + X * (1 - T) * U + it * T * U - u) / d;
      const [vt, Lt, at] = i(Math.max(0, Math.min(1, st)));
      v[$] = vt, v[$ + 1] = Lt, v[$ + 2] = at, v[$ + 3] = M;
    }
  return y.putImageData(w, 0, 0), new P.CanvasTexture(S);
}
function xc(e, t, n, { colorFn: i, alpha: r, levels: o, vmin: s, vmax: a }) {
  const l = e.length, c = t.length, h = Ln(e, t, n, { levels: o, vmin: s, vmax: a }), { rings: f, thresholds: u, nanMask: p, cyclic: d, toLonLat: g } = h, b = u.length + 1, m = Math.max(t[0], t[c - 1]), S = Math.min(t[0], t[c - 1]), y = (x, E) => [
    (x + 180) / 360 * Vt,
    (90 - E) / 180 * ce
  ], w = document.createElement("canvas");
  w.width = Vt, w.height = ce;
  const v = w.getContext("2d");
  if (v.globalAlpha = Math.max(0, Math.min(1, r)), v.fillStyle = Ir(i(0)), d)
    v.fillRect(0, 0, Vt, ce);
  else {
    const [x, E] = y(e[0], m), [j, G] = y(e[l - 1], S);
    v.fillRect(x, E, j - x, G - E);
  }
  const M = (x) => {
    v.beginPath();
    for (const E of x) {
      for (let j = 0; j < E.length; j++) {
        const [G, F] = g(E[j][0], E[j][1]), [R, I] = y(G, F);
        j === 0 ? v.moveTo(R, I) : v.lineTo(R, I);
      }
      v.closePath();
    }
  };
  f.forEach((x, E) => {
    v.fillStyle = Ir(i((E + 1) / b));
    for (const j of [-Vt, 0, Vt])
      v.save(), v.translate(j, 0), M(x.polygons), v.fill("evenodd"), v.restore();
  }), v.globalAlpha = 1, v.globalCompositeOperation = "destination-out", v.beginPath();
  for (let x = 0; x < c - 1; x++)
    for (let E = 0; E < l - 1; E++) {
      if (!p[x * l + E]) continue;
      const [j, G] = y(e[E], Math.max(t[x], t[x + 1])), [F, R] = y(e[E + 1], Math.min(t[x], t[x + 1]));
      v.rect(j, G, F - j, R - G);
    }
  return v.fill(), v.globalCompositeOperation = "source-over", d && v.drawImage(w, 0, 0, 1, ce, Vt - 1, 0, 1, ce), new P.CanvasTexture(w);
}
function Ir([e, t, n]) {
  return `rgb(${e},${t},${n})`;
}
class Ec {
  constructor(t, n, i, r, o) {
    const {
      levels: s = 8,
      cmap: a = null,
      color: l = "#ffffff",
      alpha: c = 0.9,
      vmin: h = null,
      vmax: f = null,
      zorder: u = 1,
      smoothFactor: p = 4,
      // bilinear upsample before contouring (1 = off)
      chaikin: d = 2,
      // corner-cutting iterations on output rings (0 = off)
      linewidth: g = 1
      // px; > 1 renders as screen-space fat lines
    } = r, b = o * (1.006 + u * 1e-3), m = Ln(t, n, i, {
      levels: s,
      vmin: h,
      vmax: f,
      smoothFactor: p,
      chaikin: d
    }), { minV: S, range: y, rawRings: w, cyclic: v, toLonLat: M } = m, x = a ? Kt(a) : null, E = [], j = [];
    for (const G of w) {
      const F = (G.value - S) / y, [R, I, C] = x ? x(Math.max(0, Math.min(1, F))) : Mc(l), _ = R / 255, N = I / 255, A = C / 255;
      for (const T of G.polygons)
        for (const U of Po(T, m.wNlon, m.wNlat)) {
          const L = d > 0 ? er(U, d) : U;
          for (let H = 0; H < L.length - 1; H++) {
            const [X, it] = M(L[H][0], L[H][1]), [$, Q] = M(L[H + 1][0], L[H + 1][1]);
            !v && Math.abs($ - X) > 180 || (E.push(...Ur(it, X, b), ...Ur(Q, $, b)), j.push(_, N, A, _, N, A));
          }
        }
    }
    if (g > 1) {
      const G = new _o().setPositions(E);
      G.setColors(j);
      const F = new ko({
        vertexColors: !0,
        transparent: c < 1,
        opacity: c,
        linewidth: g,
        dashed: !1
      });
      F.resolution.set(
        typeof window < "u" && window.innerWidth || 800,
        typeof window < "u" && window.innerHeight || 600
      ), this.mesh = new oa(G, F), this.mesh.computeLineDistances(), this._geo = G, this._mat = F;
    } else {
      const G = new P.BufferGeometry();
      G.setAttribute("position", new P.Float32BufferAttribute(E, 3)), G.setAttribute("color", new P.Float32BufferAttribute(j, 3)), this.mesh = new P.LineSegments(
        G,
        new P.LineBasicMaterial({ vertexColors: !0, transparent: c < 1, opacity: c })
      ), this._geo = G, this._mat = this.mesh.material;
    }
  }
  dispose() {
    this._geo.dispose(), this._mat.dispose();
  }
}
function Mc(e) {
  const t = new P.Color(e);
  return [Math.round(t.r * 255), Math.round(t.g * 255), Math.round(t.b * 255)];
}
function Ur(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), r = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(r),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(r)
  ];
}
const Ph = {
  COASTLINE: "coastlines",
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers",
  LAKES: "lakes",
  STATES: "states",
  CITIES: "cities"
}, lt = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", ki = {
  coastlines: `${lt}/ne_110m_coastline.geojson`,
  borders: `${lt}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${lt}/ne_110m_rivers_lake_centerlines.geojson`,
  lakes: `${lt}/ne_110m_lakes.geojson`,
  land: `${lt}/ne_110m_land.geojson`,
  ocean: `${lt}/ne_110m_ocean.geojson`,
  states: `${lt}/ne_110m_admin_1_states_provinces_lines.geojson`,
  cities: "https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_populated_places.geojson"
}, _c = /* @__PURE__ */ new Set(["land", "ocean", "lakes"]), kc = {
  land: "#3b3b32",
  ocean: "#1a2a45",
  lakes: "#22406b"
}, Gc = {
  coastlines: `${lt}/ne_50m_coastline.geojson`,
  borders: `${lt}/ne_50m_admin_0_boundary_lines_land.geojson`,
  rivers: `${lt}/ne_50m_rivers_lake_centerlines.geojson`,
  lakes: `${lt}/ne_50m_lakes.geojson`,
  land: `${lt}/ne_50m_land.geojson`,
  ocean: `${lt}/ne_50m_ocean.geojson`,
  states: `${lt}/ne_50m_admin_1_states_provinces_lines.geojson`,
  cities: `${lt}/ne_50m_populated_places.geojson`
}, Fc = {
  coastlines: `${lt}/ne_10m_coastline.geojson`,
  borders: `${lt}/ne_10m_admin_0_boundary_lines_land.geojson`,
  rivers: `${lt}/ne_10m_rivers_lake_centerlines.geojson`,
  lakes: `${lt}/ne_10m_lakes.geojson`,
  land: `${lt}/ne_10m_land.geojson`,
  ocean: `${lt}/ne_10m_ocean.geojson`,
  states: `${lt}/ne_10m_admin_1_states_provinces_lines.geojson`,
  cities: `${lt}/ne_10m_populated_places.geojson`
};
function jc(e, t = "110m") {
  return (t === "10m" ? Fc : t === "50m" ? Gc : ki)[e] ?? ki[e] ?? null;
}
const Pt = 100, Nc = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !1,
  autoRotateSpeed: 0.5,
  minDistance: Pt * 1.002,
  maxDistance: Pt * 8,
  enableZoom: !0,
  zoomSpeed: 1.3
};
var ct, Ft, ht, gt, ae, an, we, Te, Ce, cn, ve, It, pt, Ie, Se, ln, ei, ni, jt, Gi, Ro, To, Pn, Fi;
class Rh {
  constructor(t, n = {}) {
    ut(this, jt);
    ut(this, ct);
    ut(this, Ft);
    ut(this, ht);
    ut(this, gt);
    ut(this, ae, []);
    // { id, type, layer }
    ut(this, an, []);
    ut(this, we, []);
    ut(this, Te, []);
    ut(this, Ce, []);
    ut(this, cn, null);
    ut(this, ve, []);
    ut(this, It, null);
    ut(this, pt, null);
    ut(this, Ie, null);
    ut(this, Se, null);
    ut(this, ln, null);
    ut(this, ei, null);
    ut(this, ni, 0);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    dt(this, ei, i), window.getComputedStyle && getComputedStyle(i).position === "static" && (i.style.position = "relative"), dt(this, It, document.createElement("div")), Object.assign(k(this, It).style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      overflow: "hidden",
      zIndex: "2"
    }), i.appendChild(k(this, It)), dt(this, pt, document.createElement("div")), k(this, pt).className = "tp-globe-tooltip", Object.assign(k(this, pt).style, {
      position: "absolute",
      zIndex: "200",
      pointerEvents: "none",
      display: "none",
      background: "rgba(15, 23, 42, 0.94)",
      backdropFilter: "blur(12px)",
      border: "1px solid #38bdf8",
      borderRadius: "8px",
      padding: "10px 14px",
      color: "#f8fafc",
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: "0.75rem",
      lineHeight: "1.4",
      boxShadow: "0 12px 28px rgba(0,0,0,0.75)",
      maxWidth: "320px",
      transition: "opacity 0.12s ease"
    }), i.appendChild(k(this, pt));
    const r = { ...Nc, ...n };
    dt(this, ht, new P.WebGLRenderer({ antialias: !0, alpha: !0 })), k(this, ht).setPixelRatio(window.devicePixelRatio), k(this, ht).setSize(i.clientWidth, i.clientHeight), i.appendChild(k(this, ht).domElement), dt(this, ct, new P.Scene()), k(this, ct).background = new P.Color(r.background), dt(this, Ft, new P.PerspectiveCamera(42, i.clientWidth / i.clientHeight, 0.05, 5e4)), k(this, Ft).position.z = Pt * 2.5, k(this, ct).add(new P.AmbientLight(16777215, 0.9));
    const o = new P.DirectionalLight(16777215, 0.8);
    o.position.set(300, 200, 300), k(this, ct).add(o);
    const s = new P.DirectionalLight(3718648, 0.35);
    s.position.set(-300, -200, -300), k(this, ct).add(s);
    let a = r.globeTexture, l = r.bumpTexture;
    r.earthSurface === "satellite" ? (a = "https://unpkg.com/three-globe/example/img/earth-night.jpg", l = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "shaded_relief" || r.earthSurface === "stock" ? (a = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", l = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "outline" || r.earthSurface === "none" ? (a = "#071126", l = "none") : r.earthSurface && (r.earthSurface.startsWith("http") || r.earthSurface.startsWith("/") || r.earthSurface.startsWith(".")) && (a = r.earthSurface);
    const c = new P.TextureLoader(), h = new P.SphereGeometry(Pt, 96, 48), f = {
      specular: new P.Color(2236962),
      shininess: 15
    };
    a && a.startsWith("#") ? (f.color = new P.Color(a), f.emissive = new P.Color(132882)) : a && a !== "none" ? (f.map = c.load(a), l && l !== "none" && (f.bumpMap = c.load(l), f.bumpScale = 0.5)) : f.color = new P.Color("#071126");
    const u = new P.MeshPhongMaterial(f);
    k(this, ct).add(new P.Mesh(h, u)), dt(this, gt, new zs(k(this, Ft), k(this, ht).domElement)), k(this, gt).autoRotate = r.autoRotate, k(this, gt).autoRotateSpeed = r.autoRotateSpeed, k(this, gt).enableDamping = !0, k(this, gt).dampingFactor = 0.05, k(this, gt).enableZoom = r.enableZoom, k(this, gt).zoomSpeed = r.zoomSpeed, k(this, gt).minDistance = r.minDistance, k(this, gt).maxDistance = r.maxDistance, dt(this, Ie, new P.Raycaster()), dt(this, Se, new P.Vector2()), k(this, ht).domElement.addEventListener("mousemove", (d) => Qt(this, jt, Ro).call(this, d)), k(this, ht).domElement.addEventListener("mouseleave", () => Qt(this, jt, Pn).call(this)), new ResizeObserver(() => {
      var b;
      const d = i.clientWidth, g = i.clientHeight;
      if (!(d === 0 || g === 0)) {
        k(this, Ft).aspect = d / g, k(this, Ft).updateProjectionMatrix(), k(this, ht).setSize(d, g);
        for (const m of k(this, an))
          (b = m.material) != null && b.isLineMaterial && m.material.resolution.set(k(this, ht).domElement.width, k(this, ht).domElement.height);
      }
    }).observe(i), Qt(this, jt, Gi).call(this);
  }
  // ── Camera Navigation ───────────────────────────────────────────────────────
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    const r = (90 - t) * (Math.PI / 180), o = (n + 180) * (Math.PI / 180), s = Pt * i;
    return k(this, Ft).position.set(
      -s * Math.sin(r) * Math.cos(o),
      s * Math.cos(r),
      s * Math.sin(r) * Math.sin(o)
    ), k(this, Ft).lookAt(0, 0, 0), k(this, gt).target.set(0, 0, 0), k(this, gt).update(), this;
  }
  flyTo({ lat: t = 0, lon: n = 0, lng: i = 0, altitude: r = 1.8 } = {}) {
    const o = i || n, s = (90 - t) * (Math.PI / 180), a = (o + 180) * (Math.PI / 180), l = Pt * r, c = ye(t, o, Pt);
    return k(this, Ft).position.set(
      -l * Math.sin(s) * Math.cos(a),
      l * Math.cos(s),
      l * Math.sin(s) * Math.sin(a)
    ), k(this, gt).target.set(c[0], c[1], c[2]), k(this, gt).update(), this;
  }
  setAutoRotate(t) {
    return k(this, gt).autoRotate = t, this;
  }
  // ── 3D Markers & Scatter with Tooltips ──────────────────────────────────────
  /**
   * Place an interactive 3D marker at (lat, lon) on the globe.
   * Options:
   *   style: 'vertical_line' | 'needle' | 'dot' | 'pin' | 'sphere'
   *   color: hex or CSS string (default '#ef4444')
   *   height: vertical line length (default 2.4)
   *   size: dot/sphere radius (default 0.22)
   *   tooltip: string, HTML, or metadata object for hover tooltip card
   *   label: optional static text label
   */
  marker(t, n, i = {}) {
    const {
      style: r = "vertical_line",
      color: o = "#ef4444",
      height: s = 2.4,
      size: a = 0.22,
      tooltip: l = null,
      label: c = null,
      altitude: h = 3e-3
    } = i, f = Pt * (1 + h), u = Dr(t, n, f), p = Dr(t, n, f + s), d = new P.Group(), g = ++fr(this, ni)._;
    if (r === "vertical_line" || r === "needle" || r === "pin") {
      const w = new P.BufferGeometry();
      w.setAttribute("position", new P.Float32BufferAttribute([
        u.x,
        u.y,
        u.z,
        p.x,
        p.y,
        p.z
      ], 3));
      const v = new P.LineBasicMaterial({
        color: new P.Color(o),
        linewidth: 2,
        transparent: !0,
        opacity: 0.95
      }), M = new P.LineSegments(w, v);
      d.add(M);
      const x = new P.SphereGeometry(a * 0.7, 12, 12), E = new P.MeshBasicMaterial({ color: new P.Color(o) }), j = new P.Mesh(x, E);
      j.position.copy(p), d.add(j);
      const G = new P.SphereGeometry(a * 0.5, 10, 10), F = new P.MeshBasicMaterial({ color: new P.Color(o) }), R = new P.Mesh(G, F);
      R.position.copy(u), d.add(R);
    } else {
      const w = new P.SphereGeometry(a, 16, 16), v = new P.MeshBasicMaterial({ color: new P.Color(o) }), M = new P.Mesh(w, v);
      M.position.copy(u), d.add(M);
    }
    const b = Math.max(s, a * 4), m = new P.CylinderGeometry(0.7, 0.7, b, 8);
    m.translate(0, b / 2, 0), m.rotateX(Math.PI / 2);
    const S = new P.MeshBasicMaterial({ visible: !1 }), y = new P.Mesh(m, S);
    return y.position.copy(u), y.lookAt(p), y.userData = { id: g, lat: t, lon: n, label: c, tooltip: l, color: o, style: r }, d.renderOrder = 30, k(this, ct).add(d), k(this, ct).add(y), k(this, Te).push({ id: g, group: d, hitbox: y }), k(this, Ce).push(y), c && this.text(n, t, c, { color: "#ffffff", dy: -14 }), g;
  }
  /**
   * Scatter 3D markers across geographic arrays (lons, lats).
   */
  scatter(t, n, i = {}) {
    const {
      style: r = "vertical_line",
      color: o = "#ef4444",
      height: s = 2.4,
      size: a = 0.22,
      tooltips: l = null,
      tooltip: c = null,
      values: h = null,
      cmap: f = "viridis",
      vmin: u = null,
      vmax: p = null
    } = i, d = h && f ? Kt(f) : null;
    let g = u, b = p;
    d && (g == null || b == null) && h && (g = Math.min(...h), b = Math.max(...h));
    const m = b - g || 1, S = Math.min(t.length, n.length);
    for (let y = 0; y < S; y++) {
      let w = o;
      if (d && h && h[y] != null) {
        const M = Math.max(0, Math.min(1, (h[y] - g) / m));
        w = d(M);
      }
      const v = l ? l[y] : c || null;
      this.marker(n[y], t[y], { ...i, color: w, tooltip: v, style: r, height: s, size: a });
    }
    return this;
  }
  clearMarkers() {
    for (const t of k(this, Te))
      k(this, ct).remove(t.group), k(this, ct).remove(t.hitbox);
    return dt(this, Te, []), dt(this, Ce, []), Qt(this, jt, Pn).call(this), this;
  }
  // ── Plot and GeoJSON Vectors ────────────────────────────────────────────────
  /**
   * Render lines or polygons on the 3D sphere from a coordinate array [[lon, lat], ...].
   */
  plot(t, n = {}) {
    const {
      color: i = "#38bdf8",
      linewidth: r = 2,
      opacity: o = 0.95,
      altitude: s = 6e-3
    } = n, a = Pt * (1 + s), l = [];
    for (let u = 0; u < t.length - 1; u++) {
      const p = ye(t[u][1], t[u][0], a), d = ye(t[u + 1][1], t[u + 1][0], a);
      l.push(...p, ...d);
    }
    if (l.length === 0) return this;
    const c = new P.BufferGeometry();
    c.setAttribute("position", new P.Float32BufferAttribute(l, 3));
    const h = new P.LineBasicMaterial({
      color: new P.Color(i),
      linewidth: r,
      transparent: o < 1,
      opacity: o,
      depthWrite: !1
    }), f = new P.LineSegments(c, h);
    return f.renderOrder = 20, k(this, ct).add(f), k(this, we).push(f), this;
  }
  /**
   * Render arbitrary GeoJSON geometries on the 3D globe.
   */
  addGeoJSON(t, n = {}) {
    const {
      color: i = "rgba(200,220,255,0.85)",
      linewidth: r = 1,
      opacity: o = 0.85,
      altitude: s = 5e-3
    } = n, a = Or(t, Pt * (1 + s));
    if (a.length === 0) return this;
    const l = new P.BufferGeometry();
    l.setAttribute("position", new P.Float32BufferAttribute(a, 3));
    const c = new P.LineBasicMaterial({
      color: new P.Color(i),
      linewidth: r,
      transparent: o < 1,
      opacity: o,
      depthWrite: !1
    }), h = new P.LineSegments(l, c);
    return h.renderOrder = 18, k(this, ct).add(h), k(this, we).push(h), this;
  }
  text(t, n, i, r = {}) {
    const {
      color: o = "#e2e8f0",
      fontSize: s = 11,
      fontWeight: a = "600",
      dx: l = 0,
      dy: c = 0,
      altitude: h = 6e-3
    } = r, f = ye(n, t, Pt * (1 + h)), u = new P.Vector3(...f), p = document.createElement("div");
    return p.textContent = i, Object.assign(p.style, {
      position: "absolute",
      color: o,
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: `${s}px`,
      fontWeight: a,
      pointerEvents: "none",
      transform: `translate(calc(-50% + ${l}px), calc(-100% + ${c}px))`,
      whiteSpace: "nowrap",
      textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
      display: "none"
    }), k(this, It).appendChild(p), k(this, ve).push({ pos3d: u, el: p, name: i }), this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  pcolormesh(t, n, i, r = {}) {
    return Qt(this, jt, Fi).call(this, "pcolormesh", t, n, i, { ...r, levels: null });
  }
  contourf(t, n, i, r = {}) {
    const o = r.levels ?? 12;
    return Qt(this, jt, Fi).call(this, "contourf", t, n, i, { ...r, levels: o });
  }
  contour(t, n, i, r = {}) {
    const o = new Ec(t, n, i, r, Pt);
    k(this, ct).add(o.mesh);
    const s = `contour_${Date.now()}`;
    return k(this, ae).push({ id: s, type: "contour", layer: o }), s;
  }
  // ── Feature lines ────────────────────────────────────────────────────────────
  addFeature(t, n = {}) {
    const {
      color: i = "#ffffff",
      linewidth: r = 1,
      opacity: o = 0.85,
      altitude: s = 5e-3,
      url: a = null
    } = n, l = a ?? ki[t];
    return l ? (fetch(l).then((c) => c.json()).then((c) => {
      if (c.features && c.features.length > 0 && c.features[0].geometry && c.features[0].geometry.type === "Point") {
        c.features.forEach((d) => {
          const g = d.properties.NAME || d.properties.name || d.properties.NAMEASCII;
          if (!g) return;
          const [b, m] = d.geometry.coordinates;
          this.text(b, m, g, { color: i, altitude: s });
        });
        return;
      }
      const h = Or(c, Pt * (1 + s));
      if (!h || h.length === 0) return;
      const f = new P.BufferGeometry();
      f.setAttribute("position", new P.Float32BufferAttribute(h, 3));
      const u = new P.LineBasicMaterial({
        color: new P.Color(i),
        linewidth: r,
        opacity: o,
        transparent: o < 1,
        depthWrite: !1
      }), p = new P.LineSegments(f, u);
      p.renderOrder = 15, k(this, ct).add(p), k(this, an).push(p);
    }).catch((c) => {
      console.warn(`terraplot: failed to load feature "${t}":`, c);
    }), this) : (console.warn(`terraplot: unknown feature "${t}"`), this);
  }
  // ── Animation ────────────────────────────────────────────────────────────────
  animate(t, n = {}) {
    const {
      type: i = "pcolormesh",
      interval: r = 600,
      loop: o = !0,
      layerOptions: s = {},
      onFrame: a = null
    } = n;
    let l, c, h;
    !Array.isArray(t) && t.frames ? (c = t.lons, h = t.lats, l = t.frames) : l = t;
    let f = 0, u = !1, p = null;
    const d = (w) => {
      const v = l[w], M = c ?? v.lons, x = h ?? v.lats;
      this.clear(i), this[i](M, x, v.field, s), a == null || a(w, v);
    }, g = () => {
      if (f++, f >= l.length)
        if (o) f = 0;
        else {
          m();
          return;
        }
      d(f);
    }, b = () => {
      u || (u = !0, g(), p = setInterval(g, r));
    }, m = () => {
      u = !1, clearInterval(p);
    }, S = () => {
      m(), f = 0, this.clear(i);
    }, y = (w) => {
      f = Math.max(0, Math.min(l.length - 1, w)), d(f);
    };
    return b(), { play: b, pause: m, stop: S, seek: y, get frame() {
      return f;
    } };
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  clear(t) {
    return dt(this, ae, k(this, ae).filter(({ id: n, type: i, layer: r }) => n === t || i === t ? (k(this, ct).remove(r.mesh), r.dispose(), !1) : !0)), this;
  }
  clearAll() {
    for (const { layer: t } of k(this, ae))
      k(this, ct).remove(t.mesh), t.dispose();
    dt(this, ae, []);
    for (const t of k(this, we))
      k(this, ct).remove(t), t.geometry && t.geometry.dispose(), t.material && t.material.dispose();
    return dt(this, we, []), this.clearMarkers(), k(this, It) && k(this, It).replaceChildren(), dt(this, ve, []), this;
  }
  dispose() {
    cancelAnimationFrame(k(this, cn)), this.clearAll(), k(this, ht).dispose(), k(this, It) && k(this, It).parentNode && k(this, It).parentNode.removeChild(k(this, It)), k(this, pt) && k(this, pt).parentNode && k(this, pt).parentNode.removeChild(k(this, pt));
  }
  get scene() {
    return k(this, ct);
  }
  get camera() {
    return k(this, Ft);
  }
  get controls() {
    return k(this, gt);
  }
  get globeRadius() {
    return Pt;
  }
}
ct = new WeakMap(), Ft = new WeakMap(), ht = new WeakMap(), gt = new WeakMap(), ae = new WeakMap(), an = new WeakMap(), we = new WeakMap(), Te = new WeakMap(), Ce = new WeakMap(), cn = new WeakMap(), ve = new WeakMap(), It = new WeakMap(), pt = new WeakMap(), Ie = new WeakMap(), Se = new WeakMap(), ln = new WeakMap(), ei = new WeakMap(), ni = new WeakMap(), jt = new WeakSet(), Gi = function() {
  if (dt(this, cn, requestAnimationFrame(() => Qt(this, jt, Gi).call(this))), k(this, gt).update(), k(this, ve).length > 0) {
    const t = k(this, ht).domElement.clientWidth, n = k(this, ht).domElement.clientHeight;
    k(this, ve).forEach((i) => {
      if (i.pos3d.dot(k(this, Ft).position) > 0) {
        const o = i.pos3d.clone().project(k(this, Ft)), s = (o.x * 0.5 + 0.5) * t, a = (-o.y * 0.5 + 0.5) * n;
        i.el.style.left = `${s}px`, i.el.style.top = `${a}px`, i.el.style.display = "block";
      } else
        i.el.style.display = "none";
    });
  }
  k(this, ht).render(k(this, ct), k(this, Ft));
}, // ── Mouse & Tooltip Interaction ─────────────────────────────────────────────
Ro = function(t) {
  const n = k(this, ht).domElement.getBoundingClientRect(), i = t.clientX - n.left, r = t.clientY - n.top;
  k(this, Se).x = i / n.width * 2 - 1, k(this, Se).y = -(r / n.height) * 2 + 1, k(this, Ie).setFromCamera(k(this, Se), k(this, Ft));
  const o = k(this, Ie).intersectObjects(k(this, Ce));
  if (o.length > 0) {
    const s = o[0].object, a = s.userData;
    dt(this, ln, s), Qt(this, jt, To).call(this, i, r, a), k(this, ht).domElement.style.cursor = "pointer";
  } else
    dt(this, ln, null), Qt(this, jt, Pn).call(this), k(this, ht).domElement.style.cursor = "default";
}, To = function(t, n, i) {
  if (!k(this, pt) || !i) return;
  if (typeof i.tooltip == "string")
    k(this, pt).innerHTML = i.tooltip;
  else if (typeof i.tooltip == "object" && i.tooltip !== null) {
    const h = i.tooltip, f = h.name || h.title || h.id || "Marker", u = h.agency || h.type || h.category || null;
    let p = `<div style="font-weight:800; font-size:0.88rem; margin-bottom:4px; color:#38bdf8;">📍 ${f}</div>`;
    u && (p += `<span style="background:#0284c7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:0.65rem; font-weight:700; display:inline-block; margin-bottom:6px;">${u}</span>`);
    for (const [d, g] of Object.entries(h)) {
      if (["name", "title", "agency", "type", "category"].includes(d)) continue;
      const b = d.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
      p += `<div style="display:flex; justify-content:space-between; margin-bottom:3px; gap:8px;">
          <span style="color:#94a3b8;">${b}:</span>
          <span style="font-weight:700; color:#f8fafc;">${g}</span>
        </div>`;
    }
    k(this, pt).innerHTML = p;
  } else i.label && (k(this, pt).innerHTML = `<div style="font-weight:700; color:#38bdf8;">📍 ${i.label}</div>
        <div style="color:#94a3b8; font-size:0.7rem;">${i.lat.toFixed(3)}°N, ${i.lon.toFixed(3)}°W</div>`);
  const r = 280, o = 140;
  let s = t + 16, a = n + 16;
  const l = k(this, ht).domElement.clientWidth, c = k(this, ht).domElement.clientHeight;
  s + r > l && (s = t - r - 10), a + o > c && (a = n - o - 10), k(this, pt).style.left = `${s}px`, k(this, pt).style.top = `${a}px`, k(this, pt).style.display = "block";
}, Pn = function() {
  k(this, pt) && (k(this, pt).style.display = "none");
}, Fi = function(t, n, i, r, o) {
  const s = new vc(n, i, r, o, Pt);
  k(this, ct).add(s.mesh);
  const a = `${t}_${Date.now()}`;
  return k(this, ae).push({ id: a, type: t, layer: s }), a;
};
function ye(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), r = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(r),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(r)
  ];
}
function Dr(e, t, n) {
  const [i, r, o] = ye(e, t, n);
  return new P.Vector3(i, r, o);
}
function Or(e, t) {
  const n = [], i = (o) => {
    for (let s = 0; s < o.length - 1; s++) {
      const [a, l] = o[s], [c, h] = o[s + 1];
      n.push(...ye(l, a, t)), n.push(...ye(h, c, t));
    }
  }, r = (o) => {
    o && (o.type === "Polygon" ? o.coordinates.forEach(i) : o.type === "MultiPolygon" ? o.coordinates.forEach((s) => s.forEach(i)) : o.type === "LineString" ? i(o.coordinates) : o.type === "MultiLineString" && o.coordinates.forEach(i));
  };
  return e.type === "FeatureCollection" ? e.features.forEach((o) => r(o.geometry)) : e.type === "Feature" ? r(e.geometry) : r(e), n;
}
var W = 1e-6, Co = 1e-12, K = Math.PI, ft = K / 2, Lr = K / 4, Dt = K * 2, yt = 180 / K, nt = K / 180, tt = Math.abs, He = Math.atan, zt = Math.atan2, J = Math.cos, Sn = Math.ceil, Io = Math.exp, Hn = Math.log, gi = Math.pow, D = Math.sin, Zt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, _t = Math.sqrt, nr = Math.tan;
function Uo(e) {
  return e > 1 ? 0 : e < -1 ? K : Math.acos(e);
}
function Ot(e) {
  return e > 1 ? ft : e < -1 ? -ft : Math.asin(e);
}
function Hr(e) {
  return (e = D(e / 2)) * e;
}
function wt() {
}
function Jn(e, t) {
  e && Zr.hasOwnProperty(e.type) && Zr[e.type](e, t);
}
var Jr = {
  Feature: function(e, t) {
    Jn(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, r = n.length; ++i < r; ) Jn(n[i].geometry, t);
  }
}, Zr = {
  Sphere: function(e, t) {
    t.sphere();
  },
  Point: function(e, t) {
    e = e.coordinates, t.point(e[0], e[1], e[2]);
  },
  MultiPoint: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) e = n[i], t.point(e[0], e[1], e[2]);
  },
  LineString: function(e, t) {
    ji(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) ji(n[i], t, 0);
  },
  Polygon: function(e, t) {
    zr(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) zr(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, r = n.length; ++i < r; ) Jn(n[i], t);
  }
};
function ji(e, t, n) {
  var i = -1, r = e.length - n, o;
  for (t.lineStart(); ++i < r; ) o = e[i], t.point(o[0], o[1], o[2]);
  t.lineEnd();
}
function zr(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) ji(e[n], t, 1);
  t.polygonEnd();
}
function ue(e, t) {
  e && Jr.hasOwnProperty(e.type) ? Jr[e.type](e, t) : Jn(e, t);
}
function Ni(e) {
  return [zt(e[1], e[0]), Ot(e[2])];
}
function Ue(e) {
  var t = e[0], n = e[1], i = J(n);
  return [i * J(t), i * D(t), D(n)];
}
function xn(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Zn(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function bi(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function En(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function Ai(e) {
  var t = _t(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function Pi(e, t) {
  function n(i, r) {
    return i = e(i, r), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, r) {
    return i = t.invert(i, r), i && e.invert(i[0], i[1]);
  }), n;
}
function Ri(e, t) {
  return tt(e) > K && (e -= Math.round(e / Dt) * Dt), [e, t];
}
Ri.invert = Ri;
function Do(e, t, n) {
  return (e %= Dt) ? t || n ? Pi(Wr(e), Vr(t, n)) : Wr(e) : t || n ? Vr(t, n) : Ri;
}
function Yr(e) {
  return function(t, n) {
    return t += e, tt(t) > K && (t -= Math.round(t / Dt) * Dt), [t, n];
  };
}
function Wr(e) {
  var t = Yr(e);
  return t.invert = Yr(-e), t;
}
function Vr(e, t) {
  var n = J(e), i = D(e), r = J(t), o = D(t);
  function s(a, l) {
    var c = J(l), h = J(a) * c, f = D(a) * c, u = D(l), p = u * n + h * i;
    return [
      zt(f * r - p * o, h * n - u * i),
      Ot(p * r + f * o)
    ];
  }
  return s.invert = function(a, l) {
    var c = J(l), h = J(a) * c, f = D(a) * c, u = D(l), p = u * r - f * o;
    return [
      zt(f * r + u * o, h * n + p * i),
      Ot(p * n - h * i)
    ];
  }, s;
}
function Ac(e) {
  e = Do(e[0] * nt, e[1] * nt, e.length > 2 ? e[2] * nt : 0);
  function t(n) {
    return n = e(n[0] * nt, n[1] * nt), n[0] *= yt, n[1] *= yt, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * nt, n[1] * nt), n[0] *= yt, n[1] *= yt, n;
  }, t;
}
function Pc(e, t, n, i, r, o) {
  if (n) {
    var s = J(t), a = D(t), l = i * n;
    r == null ? (r = t + i * Dt, o = t - l / 2) : (r = qr(s, r), o = qr(s, o), (i > 0 ? r < o : r > o) && (r += i * Dt));
    for (var c, h = r; i > 0 ? h > o : h < o; h -= l)
      c = Ni([s, -a * J(h), -a * D(h)]), e.point(c[0], c[1]);
  }
}
function qr(e, t) {
  t = Ue(t), t[0] -= e, Ai(t);
  var n = Uo(-t[1]);
  return ((-t[2] < 0 ? -n : n) + Dt - W) % Dt;
}
function Oo() {
  var e = [], t;
  return {
    point: function(n, i, r) {
      t.push([n, i, r]);
    },
    lineStart: function() {
      e.push(t = []);
    },
    lineEnd: wt,
    rejoin: function() {
      e.length > 1 && e.push(e.pop().concat(e.shift()));
    },
    result: function() {
      var n = e;
      return e = [], t = null, n;
    }
  };
}
function Rn(e, t) {
  return tt(e[0] - t[0]) < W && tt(e[1] - t[1]) < W;
}
function Mn(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function Lo(e, t, n, i, r) {
  var o = [], s = [], a, l;
  if (e.forEach(function(d) {
    if (!((g = d.length - 1) <= 0)) {
      var g, b = d[0], m = d[g], S;
      if (Rn(b, m)) {
        if (!b[2] && !m[2]) {
          for (r.lineStart(), a = 0; a < g; ++a) r.point((b = d[a])[0], b[1]);
          r.lineEnd();
          return;
        }
        m[0] += 2 * W;
      }
      o.push(S = new Mn(b, d, null, !0)), s.push(S.o = new Mn(b, null, S, !1)), o.push(S = new Mn(m, d, null, !1)), s.push(S.o = new Mn(m, null, S, !0));
    }
  }), !!o.length) {
    for (s.sort(t), Kr(o), Kr(s), a = 0, l = s.length; a < l; ++a)
      s[a].e = n = !n;
    for (var c = o[0], h, f; ; ) {
      for (var u = c, p = !0; u.v; ) if ((u = u.n) === c) return;
      h = u.z, r.lineStart();
      do {
        if (u.v = u.o.v = !0, u.e) {
          if (p)
            for (a = 0, l = h.length; a < l; ++a) r.point((f = h[a])[0], f[1]);
          else
            i(u.x, u.n.x, 1, r);
          u = u.n;
        } else {
          if (p)
            for (h = u.p.z, a = h.length - 1; a >= 0; --a) r.point((f = h[a])[0], f[1]);
          else
            i(u.x, u.p.x, -1, r);
          u = u.p;
        }
        u = u.o, h = u.z, p = !p;
      } while (!u.v);
      r.lineEnd();
    }
  }
}
function Kr(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], r; ++n < t; )
      i.n = r = e[n], r.p = i, i = r;
    i.n = r = e[0], r.p = i;
  }
}
function yi(e) {
  return tt(e[0]) <= K ? e[0] : Zt(e[0]) * ((tt(e[0]) + K) % Dt - K);
}
function Rc(e, t) {
  var n = yi(t), i = t[1], r = D(i), o = [D(n), -J(n), 0], s = 0, a = 0, l = new de();
  r === 1 ? i = ft + W : r === -1 && (i = -ft - W);
  for (var c = 0, h = e.length; c < h; ++c)
    if (u = (f = e[c]).length)
      for (var f, u, p = f[u - 1], d = yi(p), g = p[1] / 2 + Lr, b = D(g), m = J(g), S = 0; S < u; ++S, d = w, b = M, m = x, p = y) {
        var y = f[S], w = yi(y), v = y[1] / 2 + Lr, M = D(v), x = J(v), E = w - d, j = E >= 0 ? 1 : -1, G = j * E, F = G > K, R = b * M;
        if (l.add(zt(R * j * D(G), m * x + R * J(G))), s += F ? E + j * Dt : E, F ^ d >= n ^ w >= n) {
          var I = Zn(Ue(p), Ue(y));
          Ai(I);
          var C = Zn(o, I);
          Ai(C);
          var _ = (F ^ E >= 0 ? -1 : 1) * Ot(C[2]);
          (i > _ || i === _ && (I[0] || I[1])) && (a += F ^ E >= 0 ? 1 : -1);
        }
      }
  return (s < -W || s < W && l < -Co) ^ a & 1;
}
function Ho(e, t, n, i) {
  return function(r) {
    var o = t(r), s = Oo(), a = t(s), l = !1, c, h, f, u = {
      point: p,
      lineStart: g,
      lineEnd: b,
      polygonStart: function() {
        u.point = m, u.lineStart = S, u.lineEnd = y, h = [], c = [];
      },
      polygonEnd: function() {
        u.point = p, u.lineStart = g, u.lineEnd = b, h = tr(h);
        var w = Rc(c, i);
        h.length ? (l || (r.polygonStart(), l = !0), Lo(h, Cc, w, n, r)) : w && (l || (r.polygonStart(), l = !0), r.lineStart(), n(null, null, 1, r), r.lineEnd()), l && (r.polygonEnd(), l = !1), h = c = null;
      },
      sphere: function() {
        r.polygonStart(), r.lineStart(), n(null, null, 1, r), r.lineEnd(), r.polygonEnd();
      }
    };
    function p(w, v) {
      e(w, v) && r.point(w, v);
    }
    function d(w, v) {
      o.point(w, v);
    }
    function g() {
      u.point = d, o.lineStart();
    }
    function b() {
      u.point = p, o.lineEnd();
    }
    function m(w, v) {
      f.push([w, v]), a.point(w, v);
    }
    function S() {
      a.lineStart(), f = [];
    }
    function y() {
      m(f[0][0], f[0][1]), a.lineEnd();
      var w = a.clean(), v = s.result(), M, x = v.length, E, j, G;
      if (f.pop(), c.push(f), f = null, !!x) {
        if (w & 1) {
          if (j = v[0], (E = j.length - 1) > 0) {
            for (l || (r.polygonStart(), l = !0), r.lineStart(), M = 0; M < E; ++M) r.point((G = j[M])[0], G[1]);
            r.lineEnd();
          }
          return;
        }
        x > 1 && w & 2 && v.push(v.pop().concat(v.shift())), h.push(v.filter(Tc));
      }
    }
    return u;
  };
}
function Tc(e) {
  return e.length > 1;
}
function Cc(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - ft - W : ft - e[1]) - ((t = t.x)[0] < 0 ? t[1] - ft - W : ft - t[1]);
}
const Br = Ho(
  function() {
    return !0;
  },
  Ic,
  Dc,
  [-K, -ft]
);
function Ic(e) {
  var t = NaN, n = NaN, i = NaN, r;
  return {
    lineStart: function() {
      e.lineStart(), r = 1;
    },
    point: function(o, s) {
      var a = o > 0 ? K : -K, l = tt(o - t);
      tt(l - K) < W ? (e.point(t, n = (n + s) / 2 > 0 ? ft : -ft), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), e.point(o, n), r = 0) : i !== a && l >= K && (tt(t - i) < W && (t -= i * W), tt(o - a) < W && (o -= a * W), n = Uc(t, n, o, s), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), r = 0), e.point(t = o, n = s), i = a;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - r;
    }
  };
}
function Uc(e, t, n, i) {
  var r, o, s = D(e - n);
  return tt(s) > W ? He((D(t) * (o = J(i)) * D(n) - D(i) * (r = J(t)) * D(e)) / (r * o * s)) : (t + i) / 2;
}
function Dc(e, t, n, i) {
  var r;
  if (e == null)
    r = n * ft, i.point(-K, r), i.point(0, r), i.point(K, r), i.point(K, 0), i.point(K, -r), i.point(0, -r), i.point(-K, -r), i.point(-K, 0), i.point(-K, r);
  else if (tt(e[0] - t[0]) > W) {
    var o = e[0] < t[0] ? K : -K;
    r = n * o / 2, i.point(-o, r), i.point(0, r), i.point(o, r);
  } else
    i.point(t[0], t[1]);
}
function Oc(e) {
  var t = J(e), n = 2 * nt, i = t > 0, r = tt(t) > W;
  function o(h, f, u, p) {
    Pc(p, e, n, u, h, f);
  }
  function s(h, f) {
    return J(h) * J(f) > t;
  }
  function a(h) {
    var f, u, p, d, g;
    return {
      lineStart: function() {
        d = p = !1, g = 1;
      },
      point: function(b, m) {
        var S = [b, m], y, w = s(b, m), v = i ? w ? 0 : c(b, m) : w ? c(b + (b < 0 ? K : -K), m) : 0;
        if (!f && (d = p = w) && h.lineStart(), w !== p && (y = l(f, S), (!y || Rn(f, y) || Rn(S, y)) && (S[2] = 1)), w !== p)
          g = 0, w ? (h.lineStart(), y = l(S, f), h.point(y[0], y[1])) : (y = l(f, S), h.point(y[0], y[1], 2), h.lineEnd()), f = y;
        else if (r && f && i ^ w) {
          var M;
          !(v & u) && (M = l(S, f, !0)) && (g = 0, i ? (h.lineStart(), h.point(M[0][0], M[0][1]), h.point(M[1][0], M[1][1]), h.lineEnd()) : (h.point(M[1][0], M[1][1]), h.lineEnd(), h.lineStart(), h.point(M[0][0], M[0][1], 3)));
        }
        w && (!f || !Rn(f, S)) && h.point(S[0], S[1]), f = S, p = w, u = v;
      },
      lineEnd: function() {
        p && h.lineEnd(), f = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return g | (d && p) << 1;
      }
    };
  }
  function l(h, f, u) {
    var p = Ue(h), d = Ue(f), g = [1, 0, 0], b = Zn(p, d), m = xn(b, b), S = b[0], y = m - S * S;
    if (!y) return !u && h;
    var w = t * m / y, v = -t * S / y, M = Zn(g, b), x = En(g, w), E = En(b, v);
    bi(x, E);
    var j = M, G = xn(x, j), F = xn(j, j), R = G * G - F * (xn(x, x) - 1);
    if (!(R < 0)) {
      var I = _t(R), C = En(j, (-G - I) / F);
      if (bi(C, x), C = Ni(C), !u) return C;
      var _ = h[0], N = f[0], A = h[1], T = f[1], U;
      N < _ && (U = _, _ = N, N = U);
      var L = N - _, H = tt(L - K) < W, X = H || L < W;
      if (!H && T < A && (U = A, A = T, T = U), X ? H ? A + T > 0 ^ C[1] < (tt(C[0] - _) < W ? A : T) : A <= C[1] && C[1] <= T : L > K ^ (_ <= C[0] && C[0] <= N)) {
        var it = En(j, (-G + I) / F);
        return bi(it, x), [C, Ni(it)];
      }
    }
  }
  function c(h, f) {
    var u = i ? e : K - e, p = 0;
    return h < -u ? p |= 1 : h > u && (p |= 2), f < -u ? p |= 4 : f > u && (p |= 8), p;
  }
  return Ho(s, a, o, i ? [0, -e] : [-K, e - K]);
}
function Lc(e, t, n, i, r, o) {
  var s = e[0], a = e[1], l = t[0], c = t[1], h = 0, f = 1, u = l - s, p = c - a, d;
  if (d = n - s, !(!u && d > 0)) {
    if (d /= u, u < 0) {
      if (d < h) return;
      d < f && (f = d);
    } else if (u > 0) {
      if (d > f) return;
      d > h && (h = d);
    }
    if (d = r - s, !(!u && d < 0)) {
      if (d /= u, u < 0) {
        if (d > f) return;
        d > h && (h = d);
      } else if (u > 0) {
        if (d < h) return;
        d < f && (f = d);
      }
      if (d = i - a, !(!p && d > 0)) {
        if (d /= p, p < 0) {
          if (d < h) return;
          d < f && (f = d);
        } else if (p > 0) {
          if (d > f) return;
          d > h && (h = d);
        }
        if (d = o - a, !(!p && d < 0)) {
          if (d /= p, p < 0) {
            if (d > f) return;
            d > h && (h = d);
          } else if (p > 0) {
            if (d < h) return;
            d < f && (f = d);
          }
          return h > 0 && (e[0] = s + h * u, e[1] = a + h * p), f < 1 && (t[0] = s + f * u, t[1] = a + f * p), !0;
        }
      }
    }
  }
}
var Ye = 1e9, _n = -Ye;
function Hc(e, t, n, i) {
  function r(c, h) {
    return e <= c && c <= n && t <= h && h <= i;
  }
  function o(c, h, f, u) {
    var p = 0, d = 0;
    if (c == null || (p = s(c, f)) !== (d = s(h, f)) || l(c, h) < 0 ^ f > 0)
      do
        u.point(p === 0 || p === 3 ? e : n, p > 1 ? i : t);
      while ((p = (p + f + 4) % 4) !== d);
    else
      u.point(h[0], h[1]);
  }
  function s(c, h) {
    return tt(c[0] - e) < W ? h > 0 ? 0 : 3 : tt(c[0] - n) < W ? h > 0 ? 2 : 1 : tt(c[1] - t) < W ? h > 0 ? 1 : 0 : h > 0 ? 3 : 2;
  }
  function a(c, h) {
    return l(c.x, h.x);
  }
  function l(c, h) {
    var f = s(c, 1), u = s(h, 1);
    return f !== u ? f - u : f === 0 ? h[1] - c[1] : f === 1 ? c[0] - h[0] : f === 2 ? c[1] - h[1] : h[0] - c[0];
  }
  return function(c) {
    var h = c, f = Oo(), u, p, d, g, b, m, S, y, w, v, M, x = {
      point: E,
      lineStart: R,
      lineEnd: I,
      polygonStart: G,
      polygonEnd: F
    };
    function E(_, N) {
      r(_, N) && h.point(_, N);
    }
    function j() {
      for (var _ = 0, N = 0, A = p.length; N < A; ++N)
        for (var T = p[N], U = 1, L = T.length, H = T[0], X, it, $ = H[0], Q = H[1]; U < L; ++U)
          X = $, it = Q, H = T[U], $ = H[0], Q = H[1], it <= i ? Q > i && ($ - X) * (i - it) > (Q - it) * (e - X) && ++_ : Q <= i && ($ - X) * (i - it) < (Q - it) * (e - X) && --_;
      return _;
    }
    function G() {
      h = f, u = [], p = [], M = !0;
    }
    function F() {
      var _ = j(), N = M && _, A = (u = tr(u)).length;
      (N || A) && (c.polygonStart(), N && (c.lineStart(), o(null, null, 1, c), c.lineEnd()), A && Lo(u, a, _, o, c), c.polygonEnd()), h = c, u = p = d = null;
    }
    function R() {
      x.point = C, p && p.push(d = []), v = !0, w = !1, S = y = NaN;
    }
    function I() {
      u && (C(g, b), m && w && f.rejoin(), u.push(f.result())), x.point = E, w && h.lineEnd();
    }
    function C(_, N) {
      var A = r(_, N);
      if (p && d.push([_, N]), v)
        g = _, b = N, m = A, v = !1, A && (h.lineStart(), h.point(_, N));
      else if (A && w) h.point(_, N);
      else {
        var T = [S = Math.max(_n, Math.min(Ye, S)), y = Math.max(_n, Math.min(Ye, y))], U = [_ = Math.max(_n, Math.min(Ye, _)), N = Math.max(_n, Math.min(Ye, N))];
        Lc(T, U, e, t, n, i) ? (w || (h.lineStart(), h.point(T[0], T[1])), h.point(U[0], U[1]), A || h.lineEnd(), M = !1) : A && (h.lineStart(), h.point(_, N), M = !1);
      }
      S = _, y = N, w = A;
    }
    return x;
  };
}
var Ti, Ci, Tn, Cn, De = {
  sphere: wt,
  point: wt,
  lineStart: Jc,
  lineEnd: wt,
  polygonStart: wt,
  polygonEnd: wt
};
function Jc() {
  De.point = zc, De.lineEnd = Zc;
}
function Zc() {
  De.point = De.lineEnd = wt;
}
function zc(e, t) {
  e *= nt, t *= nt, Ci = e, Tn = D(t), Cn = J(t), De.point = Yc;
}
function Yc(e, t) {
  e *= nt, t *= nt;
  var n = D(t), i = J(t), r = tt(e - Ci), o = J(r), s = D(r), a = i * s, l = Cn * n - Tn * i * o, c = Tn * n + Cn * i * o;
  Ti.add(zt(_t(a * a + l * l), c)), Ci = e, Tn = n, Cn = i;
}
function Wc(e) {
  return Ti = new de(), ue(e, De), +Ti;
}
var Ii = [null, null], Vc = { type: "LineString", coordinates: Ii };
function qc(e, t) {
  return Ii[0] = e, Ii[1] = t, Wc(Vc);
}
function Qr(e, t, n) {
  var i = je(e, t - W, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [r, o];
    });
  };
}
function Xr(e, t, n) {
  var i = je(e, t - W, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [o, r];
    });
  };
}
function $r() {
  var e, t, n, i, r, o, s, a, l = 10, c = l, h = 90, f = 360, u, p, d, g, b = 2.5;
  function m() {
    return { type: "MultiLineString", coordinates: S() };
  }
  function S() {
    return je(Sn(i / h) * h, n, h).map(d).concat(je(Sn(a / f) * f, s, f).map(g)).concat(je(Sn(t / l) * l, e, l).filter(function(y) {
      return tt(y % h) > W;
    }).map(u)).concat(je(Sn(o / c) * c, r, c).filter(function(y) {
      return tt(y % f) > W;
    }).map(p));
  }
  return m.lines = function() {
    return S().map(function(y) {
      return { type: "LineString", coordinates: y };
    });
  }, m.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        d(i).concat(
          g(s).slice(1),
          d(n).reverse().slice(1),
          g(a).reverse().slice(1)
        )
      ]
    };
  }, m.extent = function(y) {
    return arguments.length ? m.extentMajor(y).extentMinor(y) : m.extentMinor();
  }, m.extentMajor = function(y) {
    return arguments.length ? (i = +y[0][0], n = +y[1][0], a = +y[0][1], s = +y[1][1], i > n && (y = i, i = n, n = y), a > s && (y = a, a = s, s = y), m.precision(b)) : [[i, a], [n, s]];
  }, m.extentMinor = function(y) {
    return arguments.length ? (t = +y[0][0], e = +y[1][0], o = +y[0][1], r = +y[1][1], t > e && (y = t, t = e, e = y), o > r && (y = o, o = r, r = y), m.precision(b)) : [[t, o], [e, r]];
  }, m.step = function(y) {
    return arguments.length ? m.stepMajor(y).stepMinor(y) : m.stepMinor();
  }, m.stepMajor = function(y) {
    return arguments.length ? (h = +y[0], f = +y[1], m) : [h, f];
  }, m.stepMinor = function(y) {
    return arguments.length ? (l = +y[0], c = +y[1], m) : [l, c];
  }, m.precision = function(y) {
    return arguments.length ? (b = +y, u = Qr(o, r, 90), p = Xr(t, e, b), d = Qr(a, s, 90), g = Xr(i, n, b), m) : b;
  }, m.extentMajor([[-180, -90 + W], [180, 90 - W]]).extentMinor([[-180, -80 - W], [180, 80 + W]]);
}
function Kc(e, t) {
  var n = e[0] * nt, i = e[1] * nt, r = t[0] * nt, o = t[1] * nt, s = J(i), a = D(i), l = J(o), c = D(o), h = s * J(n), f = s * D(n), u = l * J(r), p = l * D(r), d = 2 * Ot(_t(Hr(o - i) + s * l * Hr(r - n))), g = D(d), b = d ? function(m) {
    var S = D(m *= d) / g, y = D(d - m) / g, w = y * h + S * u, v = y * f + S * p, M = y * a + S * c;
    return [
      zt(v, w) * yt,
      zt(M, _t(w * w + v * v)) * yt
    ];
  } : function() {
    return [n * yt, i * yt];
  };
  return b.distance = d, b;
}
const Ui = (e) => e;
var wi = new de(), Di = new de(), Jo, Zo, Oi, Li, le = {
  point: wt,
  lineStart: wt,
  lineEnd: wt,
  polygonStart: function() {
    le.lineStart = Bc, le.lineEnd = Xc;
  },
  polygonEnd: function() {
    le.lineStart = le.lineEnd = le.point = wt, wi.add(tt(Di)), Di = new de();
  },
  result: function() {
    var e = wi / 2;
    return wi = new de(), e;
  }
};
function Bc() {
  le.point = Qc;
}
function Qc(e, t) {
  le.point = zo, Jo = Oi = e, Zo = Li = t;
}
function zo(e, t) {
  Di.add(Li * e - Oi * t), Oi = e, Li = t;
}
function Xc() {
  zo(Jo, Zo);
}
var Oe = 1 / 0, zn = Oe, rn = -Oe, Yn = rn, Wn = {
  point: $c,
  lineStart: wt,
  lineEnd: wt,
  polygonStart: wt,
  polygonEnd: wt,
  result: function() {
    var e = [[Oe, zn], [rn, Yn]];
    return rn = Yn = -(zn = Oe = 1 / 0), e;
  }
};
function $c(e, t) {
  e < Oe && (Oe = e), e > rn && (rn = e), t < zn && (zn = t), t > Yn && (Yn = t);
}
var Hi = 0, Ji = 0, We = 0, Vn = 0, qn = 0, Ne = 0, Zi = 0, zi = 0, Ve = 0, Yo, Wo, ne, ie, Jt = {
  point: Me,
  lineStart: to,
  lineEnd: eo,
  polygonStart: function() {
    Jt.lineStart = nl, Jt.lineEnd = il;
  },
  polygonEnd: function() {
    Jt.point = Me, Jt.lineStart = to, Jt.lineEnd = eo;
  },
  result: function() {
    var e = Ve ? [Zi / Ve, zi / Ve] : Ne ? [Vn / Ne, qn / Ne] : We ? [Hi / We, Ji / We] : [NaN, NaN];
    return Hi = Ji = We = Vn = qn = Ne = Zi = zi = Ve = 0, e;
  }
};
function Me(e, t) {
  Hi += e, Ji += t, ++We;
}
function to() {
  Jt.point = tl;
}
function tl(e, t) {
  Jt.point = el, Me(ne = e, ie = t);
}
function el(e, t) {
  var n = e - ne, i = t - ie, r = _t(n * n + i * i);
  Vn += r * (ne + e) / 2, qn += r * (ie + t) / 2, Ne += r, Me(ne = e, ie = t);
}
function eo() {
  Jt.point = Me;
}
function nl() {
  Jt.point = rl;
}
function il() {
  Vo(Yo, Wo);
}
function rl(e, t) {
  Jt.point = Vo, Me(Yo = ne = e, Wo = ie = t);
}
function Vo(e, t) {
  var n = e - ne, i = t - ie, r = _t(n * n + i * i);
  Vn += r * (ne + e) / 2, qn += r * (ie + t) / 2, Ne += r, r = ie * e - ne * t, Zi += r * (ne + e), zi += r * (ie + t), Ve += r * 3, Me(ne = e, ie = t);
}
function qo(e) {
  this._context = e;
}
qo.prototype = {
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
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, Dt);
        break;
      }
    }
  },
  result: wt
};
var Yi = new de(), vi, Ko, Bo, qe, Ke, on = {
  point: wt,
  lineStart: function() {
    on.point = ol;
  },
  lineEnd: function() {
    vi && Qo(Ko, Bo), on.point = wt;
  },
  polygonStart: function() {
    vi = !0;
  },
  polygonEnd: function() {
    vi = null;
  },
  result: function() {
    var e = +Yi;
    return Yi = new de(), e;
  }
};
function ol(e, t) {
  on.point = Qo, Ko = qe = e, Bo = Ke = t;
}
function Qo(e, t) {
  qe -= e, Ke -= t, Yi.add(_t(qe * qe + Ke * Ke)), qe = e, Ke = t;
}
let no, Kn, io, ro;
class oo {
  constructor(t) {
    this._append = t == null ? Xo : sl(t), this._radius = 4.5, this._ = "";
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
        if (this._append`M${t},${n}`, this._radius !== io || this._append !== Kn) {
          const i = this._radius, r = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, io = i, Kn = this._append, ro = this._, this._ = r;
        }
        this._ += ro;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Xo(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function sl(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Xo;
  if (t !== no) {
    const n = 10 ** t;
    no = t, Kn = function(r) {
      let o = 1;
      this._ += r[0];
      for (const s = r.length; o < s; ++o)
        this._ += Math.round(arguments[o] * n) / n + r[o];
    };
  }
  return Kn;
}
function kn(e, t) {
  let n = 3, i = 4.5, r, o;
  function s(a) {
    return a && (typeof i == "function" && o.pointRadius(+i.apply(this, arguments)), ue(a, r(o))), o.result();
  }
  return s.area = function(a) {
    return ue(a, r(le)), le.result();
  }, s.measure = function(a) {
    return ue(a, r(on)), on.result();
  }, s.bounds = function(a) {
    return ue(a, r(Wn)), Wn.result();
  }, s.centroid = function(a) {
    return ue(a, r(Jt)), Jt.result();
  }, s.projection = function(a) {
    return arguments.length ? (r = a == null ? (e = null, Ui) : (e = a).stream, s) : e;
  }, s.context = function(a) {
    return arguments.length ? (o = a == null ? (t = null, new oo(n)) : new qo(t = a), typeof i != "function" && o.pointRadius(i), s) : t;
  }, s.pointRadius = function(a) {
    return arguments.length ? (i = typeof a == "function" ? a : (o.pointRadius(+a), +a), s) : i;
  }, s.digits = function(a) {
    if (!arguments.length) return n;
    if (a == null) n = null;
    else {
      const l = Math.floor(a);
      if (!(l >= 0)) throw new RangeError(`invalid digits: ${a}`);
      n = l;
    }
    return t === null && (o = new oo(n)), s;
  }, s.projection(e).digits(n).context(t);
}
function ir(e) {
  return function(t) {
    var n = new Wi();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function Wi() {
}
Wi.prototype = {
  constructor: Wi,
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
function rr(e, t, n) {
  var i = e.clipExtent && e.clipExtent();
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), ue(n, e.stream(Wn)), t(Wn.result()), i != null && e.clipExtent(i), e;
}
function $o(e, t, n) {
  return rr(e, function(i) {
    var r = t[1][0] - t[0][0], o = t[1][1] - t[0][1], s = Math.min(r / (i[1][0] - i[0][0]), o / (i[1][1] - i[0][1])), a = +t[0][0] + (r - s * (i[1][0] + i[0][0])) / 2, l = +t[0][1] + (o - s * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * s).translate([a, l]);
  }, n);
}
function al(e, t, n) {
  return $o(e, [[0, 0], t], n);
}
function cl(e, t, n) {
  return rr(e, function(i) {
    var r = +t, o = r / (i[1][0] - i[0][0]), s = (r - o * (i[1][0] + i[0][0])) / 2, a = -o * i[0][1];
    e.scale(150 * o).translate([s, a]);
  }, n);
}
function ll(e, t, n) {
  return rr(e, function(i) {
    var r = +t, o = r / (i[1][1] - i[0][1]), s = -o * i[0][0], a = (r - o * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * o).translate([s, a]);
  }, n);
}
var so = 16, hl = J(30 * nt);
function ao(e, t) {
  return +t ? ul(e, t) : fl(e);
}
function fl(e) {
  return ir({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function ul(e, t) {
  function n(i, r, o, s, a, l, c, h, f, u, p, d, g, b) {
    var m = c - i, S = h - r, y = m * m + S * S;
    if (y > 4 * t && g--) {
      var w = s + u, v = a + p, M = l + d, x = _t(w * w + v * v + M * M), E = Ot(M /= x), j = tt(tt(M) - 1) < W || tt(o - f) < W ? (o + f) / 2 : zt(v, w), G = e(j, E), F = G[0], R = G[1], I = F - i, C = R - r, _ = S * I - m * C;
      (_ * _ / y > t || tt((m * I + S * C) / y - 0.5) > 0.3 || s * u + a * p + l * d < hl) && (n(i, r, o, s, a, l, F, R, j, w /= x, v /= x, M, g, b), b.point(F, R), n(F, R, j, w, v, M, c, h, f, u, p, d, g, b));
    }
  }
  return function(i) {
    var r, o, s, a, l, c, h, f, u, p, d, g, b = {
      point: m,
      lineStart: S,
      lineEnd: w,
      polygonStart: function() {
        i.polygonStart(), b.lineStart = v;
      },
      polygonEnd: function() {
        i.polygonEnd(), b.lineStart = S;
      }
    };
    function m(E, j) {
      E = e(E, j), i.point(E[0], E[1]);
    }
    function S() {
      f = NaN, b.point = y, i.lineStart();
    }
    function y(E, j) {
      var G = Ue([E, j]), F = e(E, j);
      n(f, u, h, p, d, g, f = F[0], u = F[1], h = E, p = G[0], d = G[1], g = G[2], so, i), i.point(f, u);
    }
    function w() {
      b.point = m, i.lineEnd();
    }
    function v() {
      S(), b.point = M, b.lineEnd = x;
    }
    function M(E, j) {
      y(r = E, j), o = f, s = u, a = p, l = d, c = g, b.point = y;
    }
    function x() {
      n(f, u, h, p, d, g, o, s, r, a, l, c, so, i), b.lineEnd = w, w();
    }
    return b;
  };
}
var dl = ir({
  point: function(e, t) {
    this.stream.point(e * nt, t * nt);
  }
});
function pl(e) {
  return ir({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function ml(e, t, n, i, r) {
  function o(s, a) {
    return s *= i, a *= r, [t + e * s, n - e * a];
  }
  return o.invert = function(s, a) {
    return [(s - t) / e * i, (n - a) / e * r];
  }, o;
}
function co(e, t, n, i, r, o) {
  if (!o) return ml(e, t, n, i, r);
  var s = J(o), a = D(o), l = s * e, c = a * e, h = s / e, f = a / e, u = (a * n - s * t) / e, p = (a * t + s * n) / e;
  function d(g, b) {
    return g *= i, b *= r, [l * g - c * b + t, n - c * g - l * b];
  }
  return d.invert = function(g, b) {
    return [i * (h * g - f * b + u), r * (p - f * g - h * b)];
  }, d;
}
function ot(e) {
  return Je(function() {
    return e;
  })();
}
function Je(e) {
  var t, n = 150, i = 480, r = 250, o = 0, s = 0, a = 0, l = 0, c = 0, h, f = 0, u = 1, p = 1, d = null, g = Br, b = null, m, S, y, w = Ui, v = 0.5, M, x, E, j, G;
  function F(_) {
    return E(_[0] * nt, _[1] * nt);
  }
  function R(_) {
    return _ = E.invert(_[0], _[1]), _ && [_[0] * yt, _[1] * yt];
  }
  F.stream = function(_) {
    return j && G === _ ? j : j = dl(pl(h)(g(M(w(G = _)))));
  }, F.preclip = function(_) {
    return arguments.length ? (g = _, d = void 0, C()) : g;
  }, F.postclip = function(_) {
    return arguments.length ? (w = _, b = m = S = y = null, C()) : w;
  }, F.clipAngle = function(_) {
    return arguments.length ? (g = +_ ? Oc(d = _ * nt) : (d = null, Br), C()) : d * yt;
  }, F.clipExtent = function(_) {
    return arguments.length ? (w = _ == null ? (b = m = S = y = null, Ui) : Hc(b = +_[0][0], m = +_[0][1], S = +_[1][0], y = +_[1][1]), C()) : b == null ? null : [[b, m], [S, y]];
  }, F.scale = function(_) {
    return arguments.length ? (n = +_, I()) : n;
  }, F.translate = function(_) {
    return arguments.length ? (i = +_[0], r = +_[1], I()) : [i, r];
  }, F.center = function(_) {
    return arguments.length ? (o = _[0] % 360 * nt, s = _[1] % 360 * nt, I()) : [o * yt, s * yt];
  }, F.rotate = function(_) {
    return arguments.length ? (a = _[0] % 360 * nt, l = _[1] % 360 * nt, c = _.length > 2 ? _[2] % 360 * nt : 0, I()) : [a * yt, l * yt, c * yt];
  }, F.angle = function(_) {
    return arguments.length ? (f = _ % 360 * nt, I()) : f * yt;
  }, F.reflectX = function(_) {
    return arguments.length ? (u = _ ? -1 : 1, I()) : u < 0;
  }, F.reflectY = function(_) {
    return arguments.length ? (p = _ ? -1 : 1, I()) : p < 0;
  }, F.precision = function(_) {
    return arguments.length ? (M = ao(x, v = _ * _), C()) : _t(v);
  }, F.fitExtent = function(_, N) {
    return $o(F, _, N);
  }, F.fitSize = function(_, N) {
    return al(F, _, N);
  }, F.fitWidth = function(_, N) {
    return cl(F, _, N);
  }, F.fitHeight = function(_, N) {
    return ll(F, _, N);
  };
  function I() {
    var _ = co(n, 0, 0, u, p, f).apply(null, t(o, s)), N = co(n, i - _[0], r - _[1], u, p, f);
    return h = Do(a, l, c), x = Pi(t, N), E = Pi(h, x), M = ao(x, v), C();
  }
  function C() {
    return j = G = null, F;
  }
  return function() {
    return t = e.apply(this, arguments), F.invert = t.invert && R, I();
  };
}
function or(e) {
  var t = 0, n = K / 3, i = Je(e), r = i(t, n);
  return r.parallels = function(o) {
    return arguments.length ? i(t = o[0] * nt, n = o[1] * nt) : [t * yt, n * yt];
  }, r;
}
function gl(e) {
  var t = J(e);
  function n(i, r) {
    return [i * t, D(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, Ot(r * t)];
  }, n;
}
function bl(e, t) {
  var n = D(e), i = (n + D(t)) / 2;
  if (tt(i) < W) return gl(e);
  var r = 1 + n * (2 * i - n), o = _t(r) / i;
  function s(a, l) {
    var c = _t(r - 2 * i * D(l)) / i;
    return [c * D(a *= i), o - c * J(a)];
  }
  return s.invert = function(a, l) {
    var c = o - l, h = zt(a, tt(c)) * Zt(c);
    return c * i < 0 && (h -= K * Zt(a) * Zt(c)), [h / i, Ot((r - (a * a + c * c) * i * i) / (2 * i))];
  }, s;
}
function Gn() {
  return or(bl).scale(155.424).center([0, 33.6442]);
}
function ts(e) {
  return function(t, n) {
    var i = J(t), r = J(n), o = e(i * r);
    return o === 1 / 0 ? [2, 0] : [
      o * r * D(t),
      o * D(n)
    ];
  };
}
function un(e) {
  return function(t, n) {
    var i = _t(t * t + n * n), r = e(i), o = D(r), s = J(r);
    return [
      zt(t * o, i * s),
      Ot(i && n * o / i)
    ];
  };
}
var Be = ts(function(e) {
  return _t(2 / (1 + e));
});
Be.invert = un(function(e) {
  return 2 * Ot(e / 2);
});
function Si() {
  return ot(Be).scale(124.75).clipAngle(180 - 1e-3);
}
var es = ts(function(e) {
  return (e = Uo(e)) && e / D(e);
});
es.invert = un(function(e) {
  return e;
});
function yl() {
  return ot(es).scale(79.4188).clipAngle(180 - 1e-3);
}
function ri(e, t) {
  return [e, Hn(nr((ft + t) / 2))];
}
ri.invert = function(e, t) {
  return [e, 2 * He(Io(t)) - ft];
};
function wl() {
  return ns(ri).scale(961 / Dt);
}
function ns(e) {
  var t = ot(e), n = t.center, i = t.scale, r = t.translate, o = t.clipExtent, s = null, a, l, c;
  t.scale = function(f) {
    return arguments.length ? (i(f), h()) : i();
  }, t.translate = function(f) {
    return arguments.length ? (r(f), h()) : r();
  }, t.center = function(f) {
    return arguments.length ? (n(f), h()) : n();
  }, t.clipExtent = function(f) {
    return arguments.length ? (f == null ? s = a = l = c = null : (s = +f[0][0], a = +f[0][1], l = +f[1][0], c = +f[1][1]), h()) : s == null ? null : [[s, a], [l, c]];
  };
  function h() {
    var f = K * i(), u = t(Ac(t.rotate()).invert([0, 0]));
    return o(s == null ? [[u[0] - f, u[1] - f], [u[0] + f, u[1] + f]] : e === ri ? [[Math.max(u[0] - f, s), a], [Math.min(u[0] + f, l), c]] : [[s, Math.max(u[1] - f, a)], [l, Math.min(u[1] + f, c)]]);
  }
  return h();
}
function Fn(e) {
  return nr((ft + e) / 2);
}
function vl(e, t) {
  var n = J(e), i = e === t ? D(e) : Hn(n / J(t)) / Hn(Fn(t) / Fn(e)), r = n * gi(Fn(e), i) / i;
  if (!i) return ri;
  function o(s, a) {
    r > 0 ? a < -ft + W && (a = -ft + W) : a > ft - W && (a = ft - W);
    var l = r / gi(Fn(a), i);
    return [l * D(i * s), r - l * J(i * s)];
  }
  return o.invert = function(s, a) {
    var l = r - a, c = Zt(i) * _t(s * s + l * l), h = zt(s, tt(l)) * Zt(l);
    return l * i < 0 && (h -= K * Zt(s) * Zt(l)), [h / i, 2 * He(gi(r / c, 1 / i)) - ft];
  }, o;
}
function lo() {
  return or(vl).scale(109.5).parallels([30, 30]);
}
function Bn(e, t) {
  return [e, t];
}
Bn.invert = Bn;
function Vi() {
  return ot(Bn).scale(152.63);
}
function Sl(e, t) {
  var n = J(e), i = e === t ? D(e) : (n - J(t)) / (t - e), r = n / i + e;
  if (tt(i) < W) return Bn;
  function o(s, a) {
    var l = r - a, c = i * s;
    return [l * D(c), r - l * J(c)];
  }
  return o.invert = function(s, a) {
    var l = r - a, c = zt(s, tt(l)) * Zt(l);
    return l * i < 0 && (c -= K * Zt(s) * Zt(l)), [c / i, r - Zt(i) * _t(s * s + l * l)];
  }, o;
}
function ho() {
  return or(Sl).scale(131.154).center([0, 13.9389]);
}
var Qe = 1.340264, Xe = -0.081106, $e = 893e-6, tn = 3796e-6, Qn = _t(3) / 2, xl = 12;
function is(e, t) {
  var n = Ot(Qn * D(t)), i = n * n, r = i * i * i;
  return [
    e * J(n) / (Qn * (Qe + 3 * Xe * i + r * (7 * $e + 9 * tn * i))),
    n * (Qe + Xe * i + r * ($e + tn * i))
  ];
}
is.invert = function(e, t) {
  for (var n = t, i = n * n, r = i * i * i, o = 0, s, a, l; o < xl && (a = n * (Qe + Xe * i + r * ($e + tn * i)) - t, l = Qe + 3 * Xe * i + r * (7 * $e + 9 * tn * i), n -= s = a / l, i = n * n, r = i * i * i, !(tt(s) < Co)); ++o)
    ;
  return [
    Qn * e * (Qe + 3 * Xe * i + r * (7 * $e + 9 * tn * i)) / J(n),
    Ot(D(n) / Qn)
  ];
};
function El() {
  return ot(is).scale(177.158);
}
function rs(e, t) {
  var n = J(t), i = J(e) * n;
  return [n * D(e) / i, D(t) / i];
}
rs.invert = un(He);
function Ml() {
  return ot(rs).scale(144.049).clipAngle(60);
}
function os(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
os.invert = function(e, t) {
  var n = t, i = 25, r;
  do {
    var o = n * n, s = o * o;
    n -= r = (n * (1.007226 + o * (0.015085 + s * (-0.044475 + 0.028874 * o - 5916e-6 * s))) - t) / (1.007226 + o * (0.015085 * 3 + s * (-0.044475 * 7 + 0.028874 * 9 * o - 5916e-6 * 11 * s)));
  } while (tt(r) > W && --i > 0);
  return [
    e / (0.8707 + (o = n * n) * (-0.131979 + o * (-0.013791 + o * o * o * (3971e-6 - 1529e-6 * o)))),
    n
  ];
};
function fo() {
  return ot(os).scale(175.295);
}
function ss(e, t) {
  return [J(t) * D(e), D(t)];
}
ss.invert = un(Ot);
function _l() {
  return ot(ss).scale(249.5).clipAngle(90 + W);
}
function as(e, t) {
  var n = J(t), i = 1 + J(e) * n;
  return [n * D(e) / i, D(t) / i];
}
as.invert = un(function(e) {
  return 2 * He(e);
});
function kl() {
  return ot(as).scale(250).clipAngle(142);
}
function cs(e, t) {
  return [Hn(nr((ft + t) / 2)), -e];
}
cs.invert = function(e, t) {
  return [-t, 2 * He(Io(e)) - ft];
};
function Gl() {
  var e = ns(cs), t = e.center, n = e.rotate;
  return e.center = function(i) {
    return arguments.length ? t([-i[1], i[0]]) : (i = t(), [i[1], -i[0]]);
  }, e.rotate = function(i) {
    return arguments.length ? n([i[0], i[1], i.length > 2 ? i[2] + 90 : 90]) : (i = n(), [i[0], i[1], i[2] - 90]);
  }, n([0, 0, 90]).scale(159.155);
}
var Z = Math.abs, sr = Math.atan, ar = Math.atan2, V = Math.cos, Fl = Math.exp, qi = Math.floor, jl = Math.log, Nl = Math.max, ge = Math.min, uo = Math.pow, Bt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, q = Math.sin, _e = Math.tan, B = 1e-6, cr = 1e-12, O = Math.PI, Nt = O / 2, sn = O / 4, Re = et(2), te = 180 / O, se = O / 180;
function Al(e) {
  return e ? e / Math.sin(e) : 1;
}
function Yt(e) {
  return e > 1 ? Nt : e < -1 ? -Nt : Math.asin(e);
}
function Ze(e) {
  return e > 1 ? 0 : e < -1 ? O : Math.acos(e);
}
function et(e) {
  return e > 0 ? Math.sqrt(e) : 0;
}
function lr(e, t) {
  var n = V(t), i = Al(Ze(n * V(e /= 2)));
  return [2 * n * q(e) * i, q(t) * i];
}
lr.invert = function(e, t) {
  if (!(e * e + 4 * t * t > O * O + B)) {
    var n = e, i = t, r = 25;
    do {
      var o = q(n), s = q(n / 2), a = V(n / 2), l = q(i), c = V(i), h = q(2 * i), f = l * l, u = c * c, p = s * s, d = 1 - u * a * a, g = d ? Ze(c * a) * et(b = 1 / d) : b = 0, b, m = 2 * g * c * s - e, S = g * l - t, y = b * (u * p + g * c * a * f), w = b * (0.5 * o * h - g * 2 * l * s), v = b * 0.25 * (h * s - g * l * u * o), M = b * (f * a + g * p * c), x = w * v - M * y;
      if (!x) break;
      var E = (S * w - m * M) / x, j = (m * v - S * y) / x;
      n -= E, i -= j;
    } while ((Z(E) > B || Z(j) > B) && --r > 0);
    return [n, i];
  }
};
function Pl() {
  return ot(lr).scale(152.63);
}
function Rl(e, t) {
  if (arguments.length < 2 && (t = e), t === 1) return Be;
  if (t === 1 / 0) return ls;
  function n(i, r) {
    var o = Be(i / t, r);
    return o[0] *= e, o;
  }
  return n.invert = function(i, r) {
    var o = Be.invert(i / e, r);
    return o[0] *= t, o;
  }, n;
}
function ls(e, t) {
  return [
    e * V(t) / V(t /= 2),
    2 * q(t)
  ];
}
ls.invert = function(e, t) {
  var n = 2 * Yt(t / 2);
  return [
    e * V(n / 2) / V(n),
    n
  ];
};
function Tl() {
  var e = 2, t = Je(Rl), n = t(e);
  return n.coefficient = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(169.529);
}
function Cl(e, t, n) {
  return t === void 0 && (t = 40), n === void 0 && (n = cr), function(i, r, o, s) {
    var a, l, c;
    o = o === void 0 ? 0 : +o, s = s === void 0 ? 0 : +s;
    for (var h = 0; h < t; h++) {
      var f = e(o, s), u = f[0] - i, p = f[1] - r;
      if (Z(u) < n && Z(p) < n) break;
      var d = u * u + p * p;
      if (d > a) {
        o -= l /= 2, s -= c /= 2;
        continue;
      }
      a = d;
      var g = (o > 0 ? -1 : 1) * n, b = (s > 0 ? -1 : 1) * n, m = e(o + g, s), S = e(o, s + b), y = (m[0] - f[0]) / g, w = (m[1] - f[1]) / g, v = (S[0] - f[0]) / b, M = (S[1] - f[1]) / b, x = M * y - w * v, E = (Z(x) < 0.5 ? 0.5 : 1) / x;
      if (l = (p * v - u * M) * E, c = (u * w - p * y) * E, o += l, s += c, Z(l) < n && Z(c) < n) break;
    }
    return [o, s];
  };
}
function hs(e, t) {
  var n = e * q(t), i = 30, r;
  do
    t -= r = (t + q(t) - n) / (1 + V(t));
  while (Z(r) > B && --i > 0);
  return t / 2;
}
function Il(e, t, n) {
  function i(r, o) {
    return [e * r * V(o = hs(n, o)), t * q(o)];
  }
  return i.invert = function(r, o) {
    return o = Yt(o / t), [r / (e * V(o)), Yt((2 * o + q(2 * o)) / n)];
  }, i;
}
var ze = Il(Re / Nt, Re, O);
function Ul() {
  return ot(ze).scale(169.529);
}
var Xn = 2.00276, fs = 1.11072;
function us(e, t) {
  var n = hs(O, t);
  return [Xn * e / (1 / V(t) + fs / V(n)), (t + Re * q(n)) / Xn];
}
us.invert = function(e, t) {
  var n = Xn * t, i = t < 0 ? -sn : sn, r = 25, o, s;
  do
    s = n - Re * q(i), i -= o = (q(2 * i) + 2 * i - O * q(s)) / (2 * V(2 * i) + 2 + O * V(s) * Re * V(i));
  while (Z(o) > B && --r > 0);
  return s = n - Re * q(i), [e * (1 / V(s) + fs / V(i)) / Xn, s];
};
function ds(e) {
  var t = 0, n = Je(e), i = n(t);
  return i.parallel = function(r) {
    return arguments.length ? n(t = r * se) : t * te;
  }, i;
}
function pe(e, t) {
  return [e * V(t), t];
}
pe.invert = function(e, t) {
  return [e / V(t), t];
};
function Dl() {
  return ot(pe).scale(152.63);
}
function Ol(e) {
  if (!e) return pe;
  var t = 1 / _e(e);
  function n(i, r) {
    var o = t + e - r, s = o && i * V(r) / o;
    return [o * q(s), t - o * V(s)];
  }
  return n.invert = function(i, r) {
    var o = et(i * i + (r = t - r) * r), s = t + e - o;
    return [o / V(s) * ar(i, r), s];
  }, n;
}
function Ll() {
  return ds(Ol).scale(123.082).center([0, 26.1441]).parallel(45);
}
function Hl(e) {
  var t = V(e);
  function n(i, r) {
    return [i * t, q(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, Yt(r * t)];
  }, n;
}
function po() {
  return ds(Hl).parallel(38.58).scale(195.044);
}
function ps(e, t) {
  var n = et(8 / (3 * O));
  return [
    n * e * (1 - Z(t) / O),
    n * t
  ];
}
ps.invert = function(e, t) {
  var n = et(8 / (3 * O)), i = t / n;
  return [
    e / (n * (1 - Z(i) / O)),
    i
  ];
};
function Jl() {
  return ot(ps).scale(165.664);
}
function ms(e, t) {
  var n = et(4 - 3 * q(Z(t)));
  return [
    2 / et(6 * O) * e * n,
    Bt(t) * et(2 * O / 3) * (2 - n)
  ];
}
ms.invert = function(e, t) {
  var n = 2 - Z(t) / et(2 * O / 3);
  return [
    e * et(6 * O) / (2 * n),
    Bt(t) * Yt((4 - n * n) / 3)
  ];
};
function Zl() {
  return ot(ms).scale(165.664);
}
function gs(e, t) {
  var n = et(O * (4 + O));
  return [
    2 / n * e * (1 + et(1 - 4 * t * t / (O * O))),
    4 / n * t
  ];
}
gs.invert = function(e, t) {
  var n = et(O * (4 + O)) / 2;
  return [
    e * n / (1 + et(1 - t * t * (4 + O) / (4 * O))),
    t * n / 2
  ];
};
function zl() {
  return ot(gs).scale(180.739);
}
function bs(e, t) {
  var n = (2 + Nt) * q(t);
  t /= 2;
  for (var i = 0, r = 1 / 0; i < 10 && Z(r) > B; i++) {
    var o = V(t);
    t -= r = (t + q(t) * (o + 2) - n) / (2 * o * (1 + o));
  }
  return [
    2 / et(O * (4 + O)) * e * (1 + V(t)),
    2 * et(O / (4 + O)) * q(t)
  ];
}
bs.invert = function(e, t) {
  var n = t * et((4 + O) / O) / 2, i = Yt(n), r = V(i);
  return [
    e / (2 / et(O * (4 + O)) * (1 + r)),
    Yt((i + n * (r + 2)) / (2 + Nt))
  ];
};
function Yl() {
  return ot(bs).scale(180.739);
}
function ys(e, t) {
  return [
    e * (1 + V(t)) / et(2 + O),
    2 * t / et(2 + O)
  ];
}
ys.invert = function(e, t) {
  var n = et(2 + O), i = t * n / 2;
  return [
    n * e / (1 + V(i)),
    i
  ];
};
function Wl() {
  return ot(ys).scale(173.044);
}
function ws(e, t) {
  for (var n = (1 + Nt) * q(t), i = 0, r = 1 / 0; i < 10 && Z(r) > B; i++)
    t -= r = (t + q(t) - n) / (1 + V(t));
  return n = et(2 + O), [
    e * (1 + V(t)) / n,
    2 * t / n
  ];
}
ws.invert = function(e, t) {
  var n = 1 + Nt, i = et(n / 2);
  return [
    e * 2 * i / (1 + V(t *= i)),
    Yt((t + q(t)) / n)
  ];
};
function Vl() {
  return ot(ws).scale(173.044);
}
var oi = 0.7109889596207567, Le = 0.0528035274542;
function vs(e, t) {
  return t > -oi ? (e = ze(e, t), e[1] += Le, e) : pe(e, t);
}
vs.invert = function(e, t) {
  return t > -oi ? ze.invert(e, t - Le) : pe.invert(e, t);
};
function Ss(e, t) {
  return Z(t) > oi ? (e = ze(e, t), e[1] -= t > 0 ? Le : -Le, e) : pe(e, t);
}
Ss.invert = function(e, t) {
  return Z(t) > oi ? ze.invert(e, t + (t > 0 ? Le : -Le)) : pe.invert(e, t);
};
function ql(e, t) {
  return Z(e[0] - t[0]) < B && Z(e[1] - t[1]) < B;
}
function mo(e, t) {
  for (var n = -1, i = e.length, r = e[0], o, s, a, l = []; ++n < i; ) {
    o = e[n], s = (o[0] - r[0]) / t, a = (o[1] - r[1]) / t;
    for (var c = 0; c < t; ++c) l.push([r[0] + c * s, r[1] + c * a]);
    r = o;
  }
  return l.push(o), l;
}
function Kl(e) {
  var t = [], n, i, r, o, s, a, l, c = e[0].length;
  for (l = 0; l < c; ++l)
    n = e[0][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(mo([
      [i + B, r + B],
      [i + B, o - B],
      [s - B, o - B],
      [s - B, a + B]
    ], 30));
  for (l = e[1].length - 1; l >= 0; --l)
    n = e[1][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(mo([
      [s - B, a - B],
      [s - B, o + B],
      [i + B, o + B],
      [i + B, r - B]
    ], 30));
  return {
    type: "Polygon",
    coordinates: [tr(t)]
  };
}
function dn(e, t, n) {
  var i, r;
  function o(l, c) {
    for (var h = c < 0 ? -1 : 1, f = t[+(c < 0)], u = 0, p = f.length - 1; u < p && l > f[u][2][0]; ++u) ;
    var d = e(l - f[u][1][0], c);
    return d[0] += e(f[u][1][0], h * c > h * f[u][0][1] ? f[u][0][1] : c)[0], d;
  }
  n ? o.invert = n(o) : e.invert && (o.invert = function(l, c) {
    for (var h = r[+(c < 0)], f = t[+(c < 0)], u = 0, p = h.length; u < p; ++u) {
      var d = h[u];
      if (d[0][0] <= l && l < d[1][0] && d[0][1] <= c && c < d[1][1]) {
        var g = e.invert(l - e(f[u][1][0], 0)[0], c);
        return g[0] += f[u][1][0], ql(o(g[0], g[1]), [l, c]) ? g : null;
      }
    }
  });
  var s = ot(o), a = s.stream;
  return s.stream = function(l) {
    var c = s.rotate(), h = a(l), f = (s.rotate([0, 0]), a(l));
    return s.rotate(c), h.sphere = function() {
      ue(i, f);
    }, h;
  }, s.lobes = function(l) {
    return arguments.length ? (i = Kl(l), t = l.map(function(c) {
      return c.map(function(h) {
        return [
          [h[0][0] * se, h[0][1] * se],
          [h[1][0] * se, h[1][1] * se],
          [h[2][0] * se, h[2][1] * se]
        ];
      });
    }), r = t.map(function(c) {
      return c.map(function(h) {
        var f = e(h[0][0], h[0][1])[0], u = e(h[2][0], h[2][1])[0], p = e(h[1][0], h[0][1])[1], d = e(h[1][0], h[1][1])[1], g;
        return p > d && (g = p, p = d, d = g), [[f, p], [u, d]];
      });
    }), s) : t.map(function(c) {
      return c.map(function(h) {
        return [
          [h[0][0] * te, h[0][1] * te],
          [h[1][0] * te, h[1][1] * te],
          [h[2][0] * te, h[2][1] * te]
        ];
      });
    });
  }, t != null && s.lobes(t), s;
}
var Bl = [[
  // northern hemisphere
  [[-180, 0], [-100, 90], [-40, 0]],
  [[-40, 0], [30, 90], [180, 0]]
], [
  // southern hemisphere
  [[-180, 0], [-160, -90], [-100, 0]],
  [[-100, 0], [-60, -90], [-20, 0]],
  [[-20, 0], [20, -90], [80, 0]],
  [[80, 0], [140, -90], [180, 0]]
]];
function Ql() {
  return dn(us, Bl).scale(160.857);
}
var Xl = [[
  // northern hemisphere
  [[-180, 0], [-100, 90], [-40, 0]],
  [[-40, 0], [30, 90], [180, 0]]
], [
  // southern hemisphere
  [[-180, 0], [-160, -90], [-100, 0]],
  [[-100, 0], [-60, -90], [-20, 0]],
  [[-20, 0], [20, -90], [80, 0]],
  [[80, 0], [140, -90], [180, 0]]
]];
function go() {
  return dn(Ss, Xl).scale(152.63);
}
var $l = [[
  // northern hemisphere
  [[-180, 0], [-100, 90], [-40, 0]],
  [[-40, 0], [30, 90], [180, 0]]
], [
  // southern hemisphere
  [[-180, 0], [-160, -90], [-100, 0]],
  [[-100, 0], [-60, -90], [-20, 0]],
  [[-20, 0], [20, -90], [80, 0]],
  [[80, 0], [140, -90], [180, 0]]
]];
function th() {
  return dn(ze, $l).scale(169.529);
}
var eh = [[
  // northern hemisphere
  [[-180, 35], [-30, 90], [0, 35]],
  [[0, 35], [30, 90], [180, 35]]
], [
  // southern hemisphere
  [[-180, -10], [-102, -90], [-65, -10]],
  [[-65, -10], [5, -90], [77, -10]],
  [[77, -10], [103, -90], [180, -10]]
]];
function nh() {
  return dn(vs, eh, Cl).rotate([-20, -55]).scale(164.263).center([0, -5.4036]);
}
var ih = [[
  // northern hemisphere
  [[-180, 0], [-110, 90], [-40, 0]],
  [[-40, 0], [0, 90], [40, 0]],
  [[40, 0], [110, 90], [180, 0]]
], [
  // southern hemisphere
  [[-180, 0], [-110, -90], [-40, 0]],
  [[-40, 0], [0, -90], [40, 0]],
  [[40, 0], [110, -90], [180, 0]]
]];
function rh() {
  return dn(pe, ih).scale(152.63).rotate([-20, 0]);
}
function oh(e) {
  function t(n, i) {
    if (Z(Z(i) - Nt) < B) return [0, i < 0 ? -2 : 2];
    var r = q(i), o = uo((1 + r) / (1 - r), e / 2), s = 0.5 * (o + 1 / o) + V(n *= e);
    return [
      2 * q(n) / s,
      (o - 1 / o) / s
    ];
  }
  return t.invert = function(n, i) {
    var r = Z(i);
    if (Z(r - 2) < B) return n ? null : [0, Bt(i) * Nt];
    if (r > 2) return null;
    n /= 2, i /= 2;
    var o = n * n, s = i * i, a = 2 * i / (1 + o + s);
    return a = uo((1 + a) / (1 - a), 1 / e), [
      ar(2 * n, 1 - o - s) / e,
      Yt((a - 1) / (a + 1))
    ];
  }, t;
}
function sh() {
  var e = 0.5, t = Je(oh), n = t(e);
  return n.spacing = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(124.75);
}
function xs(e, t) {
  return [e, 1.25 * jl(_e(sn + 0.4 * t))];
}
xs.invert = function(e, t) {
  return [e, 2.5 * sr(Fl(0.8 * t)) - 0.625 * O];
};
function ah() {
  return ot(xs).scale(108.318);
}
function Es(e, t) {
  var n = t * t, i = n * n, r = n * i;
  return [
    e * (0.84719 - 0.13063 * n + r * r * (-0.04515 + 0.05494 * n - 0.02326 * i + 331e-5 * r)),
    t * (1.01183 + i * i * (-0.02625 + 0.01926 * n - 396e-5 * i))
  ];
}
Es.invert = function(e, t) {
  var n = t, i = 25, r, o, s, a;
  do
    o = n * n, s = o * o, n -= r = (n * (1.01183 + s * s * (-0.02625 + 0.01926 * o - 396e-5 * s)) - t) / (1.01183 + s * s * (9 * -0.02625 + 11 * 0.01926 * o + 13 * -396e-5 * s));
  while (Z(r) > cr && --i > 0);
  return o = n * n, s = o * o, a = o * s, [
    e / (0.84719 - 0.13063 * o + a * a * (-0.04515 + 0.05494 * o - 0.02326 * s + 331e-5 * a)),
    n
  ];
};
function ch() {
  return ot(Es).scale(175.295);
}
function Ms(e, t) {
  if (Z(t) < B) return [e, 0];
  var n = _e(t), i = e * q(t);
  return [
    q(i) / n,
    t + (1 - V(i)) / n
  ];
}
Ms.invert = function(e, t) {
  if (Z(t) < B) return [e, 0];
  var n = e * e + t * t, i = t * 0.5, r = 10, o;
  do {
    var s = _e(i), a = 1 / V(i), l = n - 2 * t * i + i * i;
    i -= o = (s * l + 2 * (i - t)) / (2 + l * a * a + 2 * (i - t) * s);
  } while (Z(o) > B && --r > 0);
  return s = _e(i), [
    (Z(t) < Z(i + 1 / s) ? Yt(e * s) : Bt(t) * Bt(e) * (Ze(Z(e * s)) + Nt)) / q(i),
    i
  ];
};
function lh() {
  return ot(Ms).scale(103.74);
}
var Ut = [
  [0.9986, -0.062],
  [1, 0],
  [0.9986, 0.062],
  [0.9954, 0.124],
  [0.99, 0.186],
  [0.9822, 0.248],
  [0.973, 0.31],
  [0.96, 0.372],
  [0.9427, 0.434],
  [0.9216, 0.4958],
  [0.8962, 0.5571],
  [0.8679, 0.6176],
  [0.835, 0.6769],
  [0.7986, 0.7346],
  [0.7597, 0.7903],
  [0.7186, 0.8435],
  [0.6732, 0.8936],
  [0.6213, 0.9394],
  [0.5722, 0.9761],
  [0.5322, 1]
];
Ut.forEach(function(e) {
  e[1] *= 1.593415793900743;
});
function _s(e, t) {
  var n = ge(18, Z(t) * 36 / O), i = qi(n), r = n - i, o = (f = Ut[i])[0], s = f[1], a = (f = Ut[++i])[0], l = f[1], c = (f = Ut[ge(19, ++i)])[0], h = f[1], f;
  return [
    e * (a + r * (c - o) / 2 + r * r * (c - 2 * a + o) / 2),
    Bt(t) * (l + r * (h - s) / 2 + r * r * (h - 2 * l + s) / 2)
  ];
}
_s.invert = function(e, t) {
  var n = t * 90, i = ge(18, Z(n / 5)), r = Nl(0, qi(i));
  do {
    var o = Ut[r][1], s = Ut[r + 1][1], a = Ut[ge(19, r + 2)][1], l = a - o, c = a - 2 * s + o, h = 2 * (Z(t) - s) / l, f = c / l, u = h * (1 - f * h * (1 - 2 * f * h));
    if (u >= 0 || r === 1) {
      n = (t >= 0 ? 5 : -5) * (u + i);
      var p = 50, d;
      do
        i = ge(18, Z(n) / 5), r = qi(i), u = i - r, o = Ut[r][1], s = Ut[r + 1][1], a = Ut[ge(19, r + 2)][1], n -= (d = Bt(t) * (s + u * (a - o) / 2 + u * u * (a - 2 * s + o) / 2) - t) * te;
      while (Z(d) > cr && --p > 0);
      break;
    }
  } while (--r >= 0);
  var g = Ut[r][0], b = Ut[r + 1][0], m = Ut[ge(19, r + 2)][0];
  return [
    e / (b + u * (m - g) / 2 + u * u * (m - 2 * b + g) / 2),
    n * se
  ];
};
function hh() {
  return ot(_s).scale(152.63);
}
function fh(e) {
  function t(n, i) {
    var r = V(i), o = (e - 1) / (e - r * V(n));
    return [
      o * r * q(n),
      o * q(i)
    ];
  }
  return t.invert = function(n, i) {
    var r = n * n + i * i, o = et(r), s = (e - et(1 - r * (e + 1) / (e - 1))) / ((e - 1) / o + o / (e - 1));
    return [
      ar(n * s, o * et(1 - s * s)),
      o ? Yt(i * s / o) : 0
    ];
  }, t;
}
function uh(e, t) {
  var n = fh(e);
  if (!t) return n;
  var i = V(t), r = q(t);
  function o(s, a) {
    var l = n(s, a), c = l[1], h = c * r / (e - 1) + i;
    return [
      l[0] * i / h,
      c / h
    ];
  }
  return o.invert = function(s, a) {
    var l = (e - 1) / (e - 1 - a * r);
    return n.invert(l * s, l * a * i);
  }, o;
}
function bo() {
  var e = 2, t = 0, n = Je(uh), i = n(e, t);
  return i.distance = function(r) {
    return arguments.length ? n(e = +r, t) : e;
  }, i.tilt = function(r) {
    return arguments.length ? n(e, t = r * se) : t * te;
  }, i.scale(432.147).clipAngle(Ze(1 / e) * te - 1e-6);
}
function ks(e, t) {
  var n = _e(t / 2), i = q(sn * n);
  return [
    e * (0.74482 - 0.34588 * i * i),
    1.70711 * n
  ];
}
ks.invert = function(e, t) {
  var n = t / 1.70711, i = q(sn * n);
  return [
    e / (0.74482 - 0.34588 * i * i),
    2 * sr(n)
  ];
};
function dh() {
  return ot(ks).scale(146.153);
}
function Gs(e, t) {
  if (Z(t) < B) return [e, 0];
  var n = Z(t / Nt), i = Yt(n);
  if (Z(e) < B || Z(Z(t) - Nt) < B) return [0, Bt(t) * O * _e(i / 2)];
  var r = V(i), o = Z(O / e - e / O) / 2, s = o * o, a = r / (n + r - 1), l = a * (2 / n - 1), c = l * l, h = c + s, f = a - c, u = s + a;
  return [
    Bt(e) * O * (o * f + et(s * f * f - h * (a * a - c))) / h,
    Bt(t) * O * (l * u - o * et((s + 1) * h - u * u)) / h
  ];
}
Gs.invert = function(e, t) {
  if (Z(t) < B) return [e, 0];
  if (Z(e) < B) return [0, Nt * q(2 * sr(t / O))];
  var n = (e /= O) * e, i = (t /= O) * t, r = n + i, o = r * r, s = -Z(t) * (1 + r), a = s - 2 * i + n, l = -2 * s + 1 + 2 * i + o, c = i / l + (2 * a * a * a / (l * l * l) - 9 * s * a / (l * l)) / 27, h = (s - a * a / (3 * l)) / l, f = 2 * et(-h / 3), u = Ze(3 * c / (h * f)) / 3;
  return [
    O * (r - 1 + et(1 + 2 * (n - i) + o)) / (2 * e),
    Bt(t) * O * (-f * V(u + O / 3) - a / (3 * l))
  ];
};
function ph() {
  return ot(Gs).scale(79.4183);
}
function Fs(e, t) {
  var n = lr(e, t);
  return [
    (n[0] + e / Nt) / 2,
    (n[1] + t) / 2
  ];
}
Fs.invert = function(e, t) {
  var n = e, i = t, r = 25;
  do {
    var o = V(i), s = q(i), a = q(2 * i), l = s * s, c = o * o, h = q(n), f = V(n / 2), u = q(n / 2), p = u * u, d = 1 - c * f * f, g = d ? Ze(o * f) * et(b = 1 / d) : b = 0, b, m = 0.5 * (2 * g * o * u + n / Nt) - e, S = 0.5 * (g * s + i) - t, y = 0.5 * b * (c * p + g * o * f * l) + 0.5 / Nt, w = b * (h * a / 4 - g * s * u), v = 0.125 * b * (a * u - g * s * c * h), M = 0.5 * b * (l * f + g * p * o) + 0.5, x = w * v - M * y, E = (S * w - m * M) / x, j = (m * v - S * y) / x;
    n -= E, i -= j;
  } while ((Z(E) > B || Z(j) > B) && --r > 0);
  return [n, i];
};
function yo() {
  return ot(Fs).scale(158.837);
}
const mh = {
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
class gh {
  constructor(t, n, i, r, o = {}) {
    this._lons = t, this._lats = n, this._opts = { ...mh, ...o };
    const s = t.length, a = n.length;
    this._nlon = s, this._nlat = a, this._u = $n(i, a, s), this._v = $n(r, a, s);
    let l = 1 / 0, c = -1 / 0;
    for (let h = 0; h < this._u.length; h++) {
      const f = Math.hypot(this._u[h], this._v[h]);
      isFinite(f) && (f < l && (l = f), f > c && (c = f));
    }
    this._minM = o.vmin ?? l, this._maxM = o.vmax ?? c;
  }
  /**
   * Render arrows as SVG path elements into an existing <g> group.
   * @param {SVGGElement} group        SVG group element to render into
   * @param {Function}    projectFn    [lon, lat] → [x, y] in pixels
   * @param {number}      canvasWidth  used for density auto-tuning
   */
  render(t, n, i) {
    const r = this._opts, o = this._nlon, s = this._nlat, a = "http://www.w3.org/2000/svg", l = r.density ?? Math.max(1, Math.round(o / 30)), c = r.cmap ? Kt(r.cmap) : null, h = this._maxM - this._minM || 1;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let f = 0; f < s; f += l)
      for (let u = 0; u < o; u += l) {
        const p = f * o + u, d = this._u[p], g = this._v[p];
        if (!isFinite(d) || !isFinite(g)) continue;
        const b = Math.hypot(d, g);
        if (b === 0) continue;
        const m = n([this._lons[u], this._lats[f]]);
        if (!m) continue;
        const S = 0.5, y = n([this._lons[u] + S, this._lats[f]]), w = n([this._lons[u], this._lats[f] + S]);
        if (!y || !w) continue;
        const v = (y[0] - m[0]) / S, M = (y[1] - m[1]) / S, x = (w[0] - m[0]) / S, E = (w[1] - m[1]) / S, j = Math.min(b, this._maxM) / this._maxM * r.scale, G = d / b, F = g / b, R = (v * G + x * F) * j / Math.hypot(v, M), I = (M * G + E * F) * j / Math.hypot(v, M), C = c ? `rgb(${c(Math.max(0, Math.min(1, (b - this._minM) / h))).join(",")})` : r.color, _ = m[0] - R / 2, N = m[1] - I / 2, A = m[0] + R / 2, T = m[1] + I / 2, U = document.createElementNS(a, "line");
        U.setAttribute("x1", _), U.setAttribute("y1", N), U.setAttribute("x2", A), U.setAttribute("y2", T), U.setAttribute("stroke", C), U.setAttribute("stroke-width", r.linewidth), U.setAttribute("stroke-linecap", "round"), t.appendChild(U);
        const L = Math.atan2(I, R), H = r.headSize, X = A - H * Math.cos(L - Math.PI / 7), it = T - H * Math.sin(L - Math.PI / 7), $ = A - H * Math.cos(L + Math.PI / 7), Q = T - H * Math.sin(L + Math.PI / 7), st = document.createElementNS(a, "polygon");
        st.setAttribute("points", `${A},${T} ${X},${it} ${$},${Q}`), st.setAttribute("fill", C), t.appendChild(st);
      }
  }
}
function $n(e, t, n) {
  if (e instanceof Float32Array || e instanceof Float64Array || !Array.isArray(e[0])) return e;
  const r = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let s = 0; s < n; s++)
      r[o * n + s] = e[o][s];
  return r;
}
const bh = {
  density: null,
  // null = auto from grid size
  length: 8,
  // px staff length
  color: "rgba(226,232,240,0.95)",
  cmap: null,
  // colour by magnitude instead of a flat colour
  linewidth: 1,
  pennant: 50,
  // speed per pennant (triangle)
  full: 10,
  // speed per full barb
  half: 5,
  // speed per half barb
  flip: !1,
  // draw barbs on the opposite side (S. hemisphere convention)
  vmin: null,
  vmax: null
};
class yh {
  constructor(t, n, i, r, o = {}) {
    this._lons = t, this._lats = n, this._opts = { ...bh, ...o };
    const s = t.length, a = n.length;
    this._nlon = s, this._nlat = a, this._u = $n(i, a, s), this._v = $n(r, a, s);
    let l = 1 / 0, c = -1 / 0;
    for (let h = 0; h < this._u.length; h++) {
      const f = Math.hypot(this._u[h], this._v[h]);
      isFinite(f) && (f < l && (l = f), f > c && (c = f));
    }
    this._minM = o.vmin ?? l, this._maxM = o.vmax ?? c;
  }
  render(t, n, i) {
    const r = this._opts, o = this._nlon, s = this._nlat, a = "http://www.w3.org/2000/svg", l = r.density ?? Math.max(1, Math.round(o / 24)), c = r.cmap ? Kt(r.cmap) : null, h = this._maxM - this._minM || 1, f = r.length;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let u = 0; u < s; u += l)
      for (let p = 0; p < o; p += l) {
        const d = u * o + p, g = this._u[d], b = this._v[d];
        if (!isFinite(g) || !isFinite(b)) continue;
        const m = n([this._lons[p], this._lats[u]]);
        if (!m || !isFinite(m[0]) || !isFinite(m[1])) continue;
        const S = 0.5, y = n([this._lons[p] + S, this._lats[u]]), w = n([this._lons[p], this._lats[u] + S]);
        if (!y || !w) continue;
        const v = (y[0] - m[0]) / S, M = (y[1] - m[1]) / S, x = (w[0] - m[0]) / S, E = (w[1] - m[1]) / S, j = Math.hypot(v, M) || 1, G = Math.hypot(g, b), F = c ? `rgb(${c(Math.max(0, Math.min(1, (G - this._minM) / h))).join(",")})` : r.color;
        if (G < r.half / 2) {
          const kt = document.createElementNS(a, "circle");
          kt.setAttribute("cx", m[0]), kt.setAttribute("cy", m[1]), kt.setAttribute("r", 2.5), kt.setAttribute("fill", "none"), kt.setAttribute("stroke", F), kt.setAttribute("stroke-width", r.linewidth), t.appendChild(kt);
          continue;
        }
        const R = -g / G, I = -b / G, C = (v * R + x * I) / j, _ = (M * R + E * I) / j, N = Math.hypot(C, _) || 1, A = C / N, T = _ / N, U = r.flip ? -1 : 1, L = -T * U, H = A * U, X = m[0] + A * f, it = m[1] + T * f, $ = [`M${m[0].toFixed(2)},${m[1].toFixed(2)}L${X.toFixed(2)},${it.toFixed(2)}`];
        let Q = G;
        const st = Math.floor(Q / r.pennant);
        Q -= st * r.pennant;
        const vt = Math.floor(Q / r.full);
        Q -= vt * r.full;
        const Lt = Math.round(Q / r.half), at = f / 6, Ct = f * 0.55;
        let St = 0;
        for (let kt = 0; kt < st; kt++) {
          const he = X - A * St, fe = it - T * St, Ps = X - A * (St + at), Rs = it - T * (St + at), si = document.createElementNS(a, "polygon");
          si.setAttribute(
            "points",
            `${he.toFixed(2)},${fe.toFixed(2)} ${(he + L * Ct).toFixed(2)},${(fe + H * Ct).toFixed(2)} ${Ps.toFixed(2)},${Rs.toFixed(2)}`
          ), si.setAttribute("fill", F), t.appendChild(si), St += at * 1.6;
        }
        st > 0 && (St += at * 0.4);
        for (let kt = 0; kt < vt; kt++) {
          const he = X - A * St, fe = it - T * St;
          $.push(`M${he.toFixed(2)},${fe.toFixed(2)}L${(he + L * Ct - A * at * 0.6).toFixed(2)},${(fe + H * Ct - T * at * 0.6).toFixed(2)}`), St += at;
        }
        for (let kt = 0; kt < Lt; kt++) {
          St === 0 && (St = at);
          const he = X - A * St, fe = it - T * St;
          $.push(`M${he.toFixed(2)},${fe.toFixed(2)}L${(he + L * Ct * 0.5 - A * at * 0.3).toFixed(2)},${(fe + H * Ct * 0.5 - T * at * 0.3).toFixed(2)}`), St += at;
        }
        const ke = document.createElementNS(a, "path");
        ke.setAttribute("d", $.join("")), ke.setAttribute("stroke", F), ke.setAttribute("stroke-width", r.linewidth), ke.setAttribute("stroke-linecap", "round"), ke.setAttribute("fill", "none"), t.appendChild(ke);
      }
  }
}
const js = {
  // ── cylindrical ──
  equirectangular: Vi,
  platecarree: Vi,
  mercator: wl,
  transversemercator: Gl,
  miller: ah,
  cylindricalequalarea: po,
  lambertcylindrical: po,
  // ── pseudocylindrical ──
  naturalearth: fo,
  naturalearth1: fo,
  naturalearth2: ch,
  robinson: hh,
  mollweide: Ul,
  sinusoidal: Dl,
  equalearth: El,
  eckert1: Jl,
  eckert2: Zl,
  eckert3: zl,
  eckert4: Yl,
  eckert5: Wl,
  eckert6: Vl,
  // ── azimuthal ──
  orthographic: _l,
  stereographic: kl,
  azimuthalequalarea: Si,
  equalarea: Si,
  lambertazimuthalequalarea: Si,
  azimuthalequidistant: yl,
  gnomonic: Ml,
  nearsideperspective: bo,
  satellite: bo,
  // ── conic ──
  conicequalarea: Gn,
  coniquequalarea: Gn,
  // legacy typo — kept for back-compat
  albersequalarea: Gn,
  albers: Gn,
  conicconformal: lo,
  lambertconformal: lo,
  conicequidistant: ho,
  equidistantconic: ho,
  // ── other / interrupted ──
  aitoff: Pl,
  hammer: Tl,
  winkeltripel: yo,
  winkel3: yo,
  bonne: Ll,
  polyconic: lh,
  lagrange: sh,
  vandergrinten: ph,
  times: dh,
  interruptedgoodehomolosine: go,
  interruptedhomolosine: go,
  interruptedmollweide: th,
  interruptedsinusoidal: rh,
  interruptedboggs: Ql,
  interruptedsinumollweide: nh
}, wh = /* @__PURE__ */ new Set([
  "conicequalarea",
  "coniquequalarea",
  "albersequalarea",
  "albers",
  "conicconformal",
  "lambertconformal",
  "conicequidistant",
  "equidistantconic"
]), vh = /* @__PURE__ */ new Set([
  "orthographic",
  "stereographic",
  "azimuthalequalarea",
  "equalarea",
  "lambertazimuthalequalarea",
  "azimuthalequidistant",
  "gnomonic",
  "nearsideperspective",
  "satellite"
]), Sh = Object.keys(js);
function Ns(e) {
  return (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
}
function xh(e) {
  const t = Ns(e), n = js[t];
  return n || (console.warn(`[GeoMap] Unknown projection '${e}' — falling back to equirectangular. Known: ${Sh.join(", ")}`), Vi);
}
const wo = 960;
class Th {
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
      background: r = "#090912",
      graticule: o = !0,
      graticuleColor: s = "rgba(255,255,255,0.09)",
      center: a = [0, 0],
      rotate: l = null,
      tooltip: c = !0,
      interactive: h = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: f = null,
      // Projection parameters (cartopy-style)
      parallels: u = null,
      // [lat1, lat2] for conic projections
      clipAngle: p = null,
      // degrees — azimuthal clip disc
      distance: d = null,
      // satellite / NearsidePerspective: multiples of Earth radius
      tilt: g = null,
      // satellite tilt in degrees
      precision: b = null
      // adaptive resampling precision
    } = n;
    this._background = r, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._fieldData = null, this._gratEl = null, this._activeAnims = [], this._extent = f || null, this._projName = i, this._projKey = Ns(i), this._projParams = { parallels: u, clipAngle: p, distance: d, tilt: g, precision: b }, this._bgImageData = null, this._gridlines = null, this._geoLayers = [];
    const m = this._el.getBoundingClientRect();
    this._w = m.width || 900, this._h = m.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = r, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const y = "http://www.w3.org/2000/svg";
    if (this._NS = y, this._svg = document.createElementNS(y, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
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
    })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", this._onClick.bind(this)), h && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = xh(i)(), this._applyProjParams(), this._proj.fitSize([this._w, this._h], { type: "Sphere" }), l && this._proj.rotate ? this._proj.rotate(l) : (a[0] !== 0 || a[1] !== 0) && this._proj.rotate && this._proj.rotate([-a[0], -a[1], 0]), f) {
      const [w, v, M, x] = f, E = Math.min(this._w, this._h) * 0.04, j = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[w, M], [w, x], [v, x], [v, M], [w, M]]]
        }
      };
      this._proj.fitExtent([[E, E], [this._w - E, this._h - E]], j);
    }
    this._path = kn().projection(this._proj), this._sphereSvg = document.createElementNS(y, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(y, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", r), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), o && (this._gratEl = document.createElementNS(y, "path"), this._gratEl.setAttribute("d", this._path($r()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", s), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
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
  pcolormesh(t, n, i, r = {}) {
    const o = ++this._nextId, { cmap: s = "viridis", alpha: a = 0.85, vmin: l = null, vmax: c = null } = r, h = Ei(t, n, i, l, c);
    return this._rasterize(h, t, n, Kt(s), a, null), this._storeField(t, n, h, r), this._layers.push({ id: o, type: "pcolormesh", lons: t, lats: n, field: i, opts: r }), o;
  }
  /**
   * Banded colour-filled field — equivalent to ax.contourf() in cartopy.
   * Rendered as SVG polygons from the SAME marching-squares rings as
   * contour() isolines (see contourGeom.js), so band boundaries and isolines
   * coincide exactly when given the same levels.
   * @param {number|number[]} opts.levels  Number of bands, or explicit edges
   */
  contourf(t, n, i, r = {}) {
    const o = ++this._nextId, { vmin: s = null, vmax: a = null } = r, l = this._renderContourfSvg(t, n, i, r);
    return this._insertFieldGroup(l), this._storeField(t, n, Ei(t, n, i, s, a), r), this._layers.push({ id: o, type: "contourf", lons: t, lats: n, field: i, opts: r, svgGroup: l }), o;
  }
  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(t, n, i, r = {}) {
    const o = ++this._nextId, s = this._renderContourSvg(t, n, i, r);
    return this._svg.appendChild(s), this._layers.push({ id: o, type: "contour", lons: t, lats: n, field: i, opts: r, svgGroup: s }), o;
  }
  /**
   * Add a geographic feature (coastlines, borders) as SVG paths.
   * GeoJSON is fetched once and cached for reprojection on setExtent().
   * @param {string} type   'coastlines' | 'borders'
   * @param {object} opts   { color, linewidth, opacity, url }
   */
  addFeature(t, n = {}) {
    const i = _c.has(t), r = t === "coastlines" ? "rgba(200,220,255,0.85)" : i ? "none" : "rgba(180,180,200,0.5)", {
      color: o = r,
      linewidth: s = 0.8,
      opacity: a = 1,
      url: l = null,
      // Areal features (land/ocean/lakes) fill by default; line features don't.
      fill: c = i ? kc[t] : "none",
      scale: h = "110m"
    } = n, f = this._featureGroups.find((m) => m.type === t);
    if (f)
      return f.opts = { color: o, linewidth: s, opacity: a, fill: c }, f.svgGroup.setAttribute("opacity", String(a)), f.geojson && this._renderFeature(f), this;
    const u = l || jc(t, h);
    if (!u)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const p = this._NS, d = document.createElementNS(p, "g");
    d.setAttribute("class", `tp-feature-${t}`), d.setAttribute("opacity", String(a)), (i && c && c !== "none" ? this._sphereSvg : this._svg).appendChild(d);
    const b = { type: t, opts: { color: o, linewidth: s, opacity: a, fill: c }, svgGroup: d, geojson: null };
    return this._featureGroups.push(b), fetch(u).then((m) => m.json()).then((m) => {
      b.geojson = m, this._renderFeature(b);
    }).catch((m) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, m)), this;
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
  quiver(t, n, i, r, o = {}) {
    const s = ++this._nextId, a = this._NS, l = document.createElementNS(a, "g");
    l.setAttribute("class", `tp-quiver-${s}`), this._svg.appendChild(l);
    const c = new gh(t, n, i, r, o);
    return c.render(l, (h) => this._proj(h), this._w), this._layers.push({ id: s, type: "quiver", lons: t, lats: n, u: i, v: r, opts: o, svgGroup: l, qLayer: c }), s;
  }
  /**
   * Drop a labelled marker at a geographic point.
   * Equivalent to ax.plot(lon, lat, marker='*') in cartopy.
   * @returns {number} marker id (use clearMarker(id) to remove)
   */
  marker(t, n, i = {}) {
    const {
      label: r = null,
      color: o = "#fbbf24",
      size: s = 6,
      ringColor: a = "rgba(0,0,0,0.85)"
    } = i, l = this._NS, c = document.createElementNS(l, "g");
    c.setAttribute("class", "tp-marker");
    const h = document.createElementNS(l, "circle"), f = document.createElementNS(l, "circle");
    c.appendChild(f), c.appendChild(h);
    let u = null;
    r && (u = document.createElementNS(l, "text"), u.setAttribute("font-size", "11"), u.setAttribute("font-family", "system-ui, sans-serif"), u.setAttribute("fill", "#e2e8f0"), u.setAttribute("paint-order", "stroke"), u.setAttribute("stroke", "rgba(0,0,0,0.85)"), u.setAttribute("stroke-width", "3"), u.textContent = r, c.appendChild(u));
    const p = { lat: t, lon: n, color: o, size: s, ringColor: a, label: r, svgEl: c, circleEl: h, ringEl: f, labelEl: u, id: ++this._nextId };
    return this._markers.push(p), this._svg.appendChild(c), this._renderMarker(p), p.id;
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
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, r = t.clientY - n.top, o = this._proj.invert([i, r]);
    if (!o) return;
    const [s, a] = o;
    if (!isFinite(s) || !isFinite(a)) return;
    let l = NaN;
    if (this._fieldData) {
      const c = this._fieldData;
      l = xi(s, a, c.lons, c.lats, c.get, c.nlon, c.nlat);
    }
    for (const c of this._clickHandlers) c({ lat: a, lon: s, value: l, x: i, y: r });
  }
  _setupInteraction() {
    let t = !1, n = !1, i, r, o, s;
    this._canvas.style.cursor = "grab", this._canvas.addEventListener("mousedown", (c) => {
      t = !0, n = !1, i = c.clientX, r = c.clientY;
      const h = this._proj.translate();
      o = h[0], s = h[1], this._canvas.style.cursor = "grabbing", c.preventDefault();
    });
    const a = (c) => {
      if (!t) return;
      const h = c.clientX - i, f = c.clientY - r;
      (Math.abs(h) > 3 || Math.abs(f) > 3) && (n = !0), this._proj.translate([o + h, s + f]), this._redrawAll();
    }, l = () => {
      t && (t = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", a), window.addEventListener("mouseup", l), this._canvas.addEventListener("click", (c) => {
      n && (c.stopImmediatePropagation(), n = !1);
    }, !0), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const h = c.deltaY < 0 ? 1.12 : 1 / 1.12, f = this._canvas.getBoundingClientRect(), u = c.clientX - f.left, p = c.clientY - f.top, d = this._proj.scale(), g = this._proj.translate(), b = d * h, m = u - (u - g[0]) * (b / d), S = p - (p - g[1]) * (b / d);
      this._proj.scale(b).translate([m, S]), this._redrawAll();
    }, { passive: !1 });
  }
  _renderFeature(t) {
    if (t.svgGroup.innerHTML = "", t.geojson && t.geojson.features && t.geojson.features.length > 0 && t.geojson.features[0].geometry && t.geojson.features[0].geometry.type === "Point") {
      t.geojson.features.forEach((i) => {
        const r = i.properties.NAME || i.properties.name || i.properties.NAMEASCII;
        if (!r) return;
        const [o, s] = i.geometry.coordinates, a = this._proj([o, s]);
        if (!a || a[0] < 0 || a[0] > this._w || a[1] < 0 || a[1] > this._h) return;
        const l = document.createElementNS(this._NS, "text");
        l.setAttribute("x", String(a[0])), l.setAttribute("y", String(a[1])), l.setAttribute("font-size", "10"), l.setAttribute("font-family", "system-ui, sans-serif"), l.setAttribute("font-weight", "bold"), l.setAttribute("fill", t.opts.color || "#ffffff"), l.setAttribute("text-anchor", "middle"), l.setAttribute("alignment-baseline", "middle"), l.setAttribute("paint-order", "stroke"), l.setAttribute("stroke", "rgba(0,0,0,0.85)"), l.setAttribute("stroke-width", "3"), l.textContent = r, t.svgGroup.appendChild(l);
      });
      return;
    }
    const n = document.createElementNS(this._NS, "path");
    n.setAttribute("d", this._path(t.geojson)), n.setAttribute("fill", t.opts.fill || "none"), n.setAttribute("stroke", t.opts.color), n.setAttribute("stroke-width", String(t.opts.linewidth)), t.svgGroup.appendChild(n);
  }
  // ── Projection parameters ─────────────────────────────────────────────────
  /** Apply cartopy-style projection parameters (parallels, clip angle, …). */
  _applyProjParams() {
    const { parallels: t, clipAngle: n, distance: i, tilt: r, precision: o } = this._projParams || {}, s = this._proj;
    t && s.parallels && s.parallels(t), n != null && s.clipAngle && s.clipAngle(n), i != null && s.distance && s.distance(i), r != null && s.tilt && s.tilt(r), o != null && s.precision && s.precision(o);
  }
  /** True when the active projection clips to a hemisphere-style disc. */
  get isAzimuthal() {
    return vh.has(this._projKey);
  }
  /** True when the active projection takes standard parallels. */
  get isConic() {
    return wh.has(this._projKey);
  }
  // ── Gridlines (cartopy ax.gridlines) ──────────────────────────────────────
  /**
   * Draw a lat/lon graticule, optionally with edge labels.
   * Equivalent to cartopy's ax.gridlines(draw_labels=True, xlocs=…, ylocs=…).
   *
   * @param {object} opts
   *   xlocs, ylocs   explicit meridian / parallel positions (arrays of degrees)
   *   xstep, ystep   regular spacing used when xlocs/ylocs are omitted (default 30)
   *   color, linewidth, linestyle ('-', '--', ':', '-.', or an SVG dasharray), opacity
   *   drawLabels     boolean — label meridians and parallels at the map edge
   *   labelColor, labelSize, labelPadding
   *   dms            boolean — degrees/minutes/seconds style labels
   * @returns {GeoMap}
   */
  gridlines(t = {}) {
    this._gratEl && (this._gratEl.remove(), this._gratEl = null), this._gridlines && this._gridlines.svgGroup.remove();
    const n = this._NS, i = document.createElementNS(n, "g");
    return i.setAttribute("class", "tp-gridlines"), this._svg.appendChild(i), this._gridlines = { opts: { ...t }, svgGroup: i }, this._renderGridlines(), this;
  }
  _renderGridlines() {
    const t = this._gridlines;
    if (!t) return;
    const n = this._NS, {
      xlocs: i = null,
      ylocs: r = null,
      xstep: o = 30,
      ystep: s = 30,
      color: a = "rgba(255,255,255,0.25)",
      linewidth: l = 0.6,
      linestyle: c = null,
      opacity: h = 1,
      drawLabels: f = !1,
      labelColor: u = "rgba(226,232,240,0.92)",
      labelSize: p = 10,
      labelPadding: d = 4,
      dms: g = !1
    } = t.opts;
    t.svgGroup.innerHTML = "", t.svgGroup.setAttribute("opacity", String(h));
    const b = i ?? jn(-180, 180, o), m = r ?? jn(-90, 90, s), S = b.map((x) => ({
      lon: x,
      coords: jn(-90, 90, 2).map((E) => [x, E])
    })), y = m.map((x) => ({
      lat: x,
      coords: jn(-180, 180, 2).map((E) => [E, x])
    })), w = Mi(c), v = (x) => {
      const E = document.createElementNS(n, "path");
      return E.setAttribute("d", this._path({ type: "LineString", coordinates: x }) || ""), E.setAttribute("fill", "none"), E.setAttribute("stroke", a), E.setAttribute("stroke-width", String(l)), w && E.setAttribute("stroke-dasharray", w), t.svgGroup.appendChild(E), E;
    };
    for (const x of S) v(x.coords);
    for (const x of y) v(x.coords);
    if (!f) return;
    const M = (x, E, j, G, F) => {
      const R = document.createElementNS(n, "text");
      R.setAttribute("x", String(x)), R.setAttribute("y", String(E)), R.setAttribute("font-size", String(p)), R.setAttribute("font-family", "system-ui, sans-serif"), R.setAttribute("fill", u), R.setAttribute("text-anchor", G), R.setAttribute("dominant-baseline", F), R.setAttribute("paint-order", "stroke"), R.setAttribute("stroke", "rgba(0,0,0,0.8)"), R.setAttribute("stroke-width", "3"), R.textContent = j, t.svgGroup.appendChild(R);
    };
    for (const x of S) {
      const E = x.coords.map((G) => this._proj(G)).filter((G) => this._inView(G));
      if (!E.length) continue;
      const j = E.reduce((G, F) => F[1] > G[1] ? F : G);
      M(
        j[0],
        Math.min(j[1] + d + p, this._h - 2),
        Eh(x.lon, g),
        "middle",
        "hanging"
      );
    }
    for (const x of y) {
      const E = x.coords.map((G) => this._proj(G)).filter((G) => this._inView(G));
      if (!E.length) continue;
      const j = E.reduce((G, F) => F[0] < G[0] ? F : G);
      M(
        Math.max(j[0] - d, 2),
        j[1],
        Mh(x.lat, g),
        "end",
        "middle"
      );
    }
  }
  _inView(t) {
    return t && isFinite(t[0]) && isFinite(t[1]) && t[0] >= 0 && t[0] <= this._w && t[1] >= 0 && t[1] <= this._h;
  }
  // ── Vector / point / text overlays ────────────────────────────────────────
  /**
   * Draw a polyline (or filled polygon) through geographic coordinates.
   * Equivalent to cartopy's ax.plot(lons, lats, transform=…).
   *
   * @param {Array<[number,number]>} coords  [[lon, lat], …]
   * @param {object} opts  { color, linewidth, linestyle, opacity, fill,
   *                         geodesic, closed, marker, markerSize, zorder }
   * @returns {number} layer id
   */
  plot(t, n = {}) {
    return this._addGeoLayer({ kind: "plot", coords: t, opts: n });
  }
  /**
   * Scatter points at geographic coordinates.
   * @param {number[]} lons
   * @param {number[]} lats
   * @param {object} opts  { color, size, sizes, values, cmap, vmin, vmax,
   *                         alpha, edgeColor, edgeWidth, marker }
   * @returns {number} layer id
   */
  scatter(t, n, i = {}) {
    return this._addGeoLayer({ kind: "scatter", lons: t, lats: n, opts: i });
  }
  /**
   * Place a text label at a geographic position.
   * @returns {number} layer id
   */
  text(t, n, i, r = {}) {
    return this._addGeoLayer({ kind: "text", lon: t, lat: n, str: i, opts: r });
  }
  /**
   * Render arbitrary GeoJSON through the current projection.
   * Equivalent to cartopy's ax.add_geometries(...).
   * @returns {number} layer id
   */
  addGeoJSON(t, n = {}) {
    return this._addGeoLayer({ kind: "geojson", geojson: t, opts: n });
  }
  /**
   * Wind barbs — standard meteorological convention
   * (half barb 5, full barb 10, pennant 50 in the units of u/v).
   * @returns {number} layer id
   */
  barbs(t, n, i, r, o = {}) {
    return this._addGeoLayer({ kind: "barbs", lons: t, lats: n, u: i, v: r, opts: o });
  }
  _addGeoLayer(t) {
    const n = this._NS, i = document.createElementNS(n, "g"), r = ++this._nextId;
    i.setAttribute("class", `tp-${t.kind}-${r}`), this._svg.appendChild(i);
    const o = { id: r, svgGroup: i, ...t };
    return this._geoLayers.push(o), this._renderGeoLayer(o), r;
  }
  _renderGeoLayer(t) {
    const n = this._NS, i = t.svgGroup;
    i.innerHTML = "";
    const r = t.opts || {};
    if (t.kind === "plot") {
      let o = t.coords;
      r.closed && o.length > 1 && (o = [...o, o[0]]), r.geodesic && (o = _h(o, r.geodesicSteps ?? 24));
      const s = r.fill && r.fill !== "none" ? { type: "Polygon", coordinates: [o] } : { type: "LineString", coordinates: o }, a = document.createElementNS(n, "path");
      a.setAttribute("d", this._path(s) || ""), a.setAttribute("fill", r.fill || "none"), a.setAttribute("stroke", r.color ?? "#fbbf24"), a.setAttribute("stroke-width", String(r.linewidth ?? 1.5)), a.setAttribute("stroke-linejoin", "round"), a.setAttribute("stroke-linecap", "round"), r.opacity != null && a.setAttribute("opacity", String(r.opacity));
      const l = Mi(r.linestyle);
      if (l && a.setAttribute("stroke-dasharray", l), i.appendChild(a), r.marker)
        for (const c of t.coords) {
          const h = this._proj(c);
          this._inView(h) && i.appendChild(vo(
            n,
            h,
            r.markerSize ?? 4,
            r.markerColor ?? r.color ?? "#fbbf24",
            r.marker
          ));
        }
      return;
    }
    if (t.kind === "scatter") {
      const { lons: o, lats: s } = t, a = Math.min(o.length, s.length), l = r.values && r.cmap ? Kt(r.cmap) : null;
      let c = r.vmin, h = r.vmax;
      l && (c == null || h == null) && (c = Math.min(...r.values), h = Math.max(...r.values));
      const f = h - c || 1;
      for (let u = 0; u < a; u++) {
        const p = this._proj([o[u], s[u]]);
        if (!this._inView(p)) continue;
        const d = l ? `rgb(${l(Math.max(0, Math.min(1, (r.values[u] - c) / f))).join(",")})` : Array.isArray(r.color) ? r.color[u] : r.color ?? "#fbbf24", g = Array.isArray(r.sizes) ? r.sizes[u] : r.size ?? 5, b = vo(n, p, g, d, r.marker || "o");
        r.alpha != null && b.setAttribute("opacity", String(r.alpha)), r.edgeColor && b.setAttribute("stroke", r.edgeColor), r.edgeWidth != null && b.setAttribute("stroke-width", String(r.edgeWidth));
        const m = r.tooltips ? r.tooltips[u] : r.tooltip || null;
        if (m) {
          const S = document.createElementNS(n, "title");
          S.textContent = typeof m == "object" ? JSON.stringify(m, null, 2) : String(m), b.appendChild(S), b.style.cursor = "pointer";
        }
        i.appendChild(b);
      }
      return;
    }
    if (t.kind === "text") {
      const o = this._proj([t.lon, t.lat]);
      if (!this._inView(o)) return;
      const s = document.createElementNS(n, "text");
      s.setAttribute("x", String(o[0] + (r.dx ?? 0))), s.setAttribute("y", String(o[1] + (r.dy ?? 0))), s.setAttribute("font-size", String(r.fontSize ?? 12)), s.setAttribute("font-family", r.fontFamily ?? "system-ui, sans-serif"), r.fontWeight && s.setAttribute("font-weight", String(r.fontWeight)), s.setAttribute("fill", r.color ?? "#e2e8f0"), s.setAttribute("text-anchor", r.anchor ?? "middle"), s.setAttribute("dominant-baseline", r.baseline ?? "middle"), r.outline !== !1 && (s.setAttribute("paint-order", "stroke"), s.setAttribute("stroke", r.outlineColor ?? "rgba(0,0,0,0.85)"), s.setAttribute("stroke-width", String(r.outlineWidth ?? 3))), r.rotation && s.setAttribute("transform", `rotate(${r.rotation} ${o[0]} ${o[1]})`), s.textContent = t.str, i.appendChild(s);
      return;
    }
    if (t.kind === "geojson") {
      const o = document.createElementNS(n, "path");
      o.setAttribute("d", this._path(t.geojson) || ""), o.setAttribute("fill", r.fill ?? "none"), o.setAttribute("stroke", r.color ?? "rgba(200,220,255,0.85)"), o.setAttribute("stroke-width", String(r.linewidth ?? 1)), r.opacity != null && o.setAttribute("opacity", String(r.opacity));
      const s = Mi(r.linestyle);
      s && o.setAttribute("stroke-dasharray", s), i.appendChild(o);
      return;
    }
    t.kind === "barbs" && (t.layer || (t.layer = new yh(t.lons, t.lats, t.u, t.v, r)), t.layer.render(i, (o) => this._proj(o), this._w));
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
      interval: r = 600,
      loop: o = !0,
      layerOptions: s = {},
      onFrame: a = null
    } = n;
    let l, c, h;
    !Array.isArray(t) && t.frames ? (c = t.lons, h = t.lats, l = t.frames) : l = t;
    let f = 0, u = !1, p = null;
    const d = (v) => {
      const M = l[v], x = c ?? M.lons, E = h ?? M.lats;
      this.clear(i), this[i](x, E, M.field, s), a == null || a(v, M);
    }, g = () => {
      d(f), f = (f + 1) % l.length, !o && f === 0 && m();
    }, b = () => {
      u || (u = !0, g(), p = setInterval(g, r));
    }, m = () => {
      u = !1, clearInterval(p);
    }, S = () => {
      m(), f = 0, this.clear(i);
    }, y = (v) => {
      f = Math.max(0, Math.min(l.length - 1, v)), d(f);
    };
    b();
    const w = { play: b, pause: m, stop: S, seek: y, get frame() {
      return f;
    } };
    return this._activeAnims.push(w), w;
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
    }), this._layers = [], this._geoLayers.forEach((t) => {
      var n;
      return (n = t.svgGroup) == null ? void 0 : n.remove();
    }), this._geoLayers = [], this._fieldData = null;
  }
  /**
   * Add a text title to the map.
   * @param {string} text
   * @param {object} opts  { x, y, color, fontSize, anchor }
   */
  title(t, n = {}) {
    const {
      x: i = this._w / 2,
      y: r = 18,
      color: o = "rgba(226,232,240,0.92)",
      fontSize: s = 14,
      anchor: a = "middle"
    } = n, l = this._NS;
    return this._titleEl || (this._titleEl = document.createElementNS(l, "text"), this._titleEl.setAttribute("class", "tp-title"), this._titleEl.setAttribute("font-family", "system-ui, sans-serif"), this._svg.appendChild(this._titleEl)), this._titleEl.setAttribute("x", i), this._titleEl.setAttribute("y", r), this._titleEl.setAttribute("fill", o), this._titleEl.setAttribute("font-size", s), this._titleEl.setAttribute("text-anchor", a), this._titleEl.textContent = t, this;
  }
  /**
   * Tear down: stop animations, remove DOM, disconnect observers.
   */
  dispose() {
    var t, n, i;
    this._activeAnims.forEach((r) => {
      var o;
      return (o = r.pause) == null ? void 0 : o.call(r);
    }), this._activeAnims = [], (t = this._resizeObs) == null || t.disconnect(), this._clickHandlers = [], this._layers.forEach((r) => {
      var o;
      return (o = r.svgGroup) == null ? void 0 : o.remove();
    }), this._layers = [], this._featureGroups.forEach((r) => r.svgGroup.remove()), this._featureGroups = [], this._markers.forEach((r) => r.svgEl.remove()), this._markers = [], this._geoLayers.forEach((r) => {
      var o;
      return (o = r.svgGroup) == null ? void 0 : o.remove();
    }), this._geoLayers = [], (n = this._gridlines) == null || n.svgGroup.remove(), this._gridlines = null, this._svg.remove(), this._sphereSvg.remove(), this._canvas.remove(), (i = this._tip) == null || i.remove();
  }
  _handleResize() {
    const t = this._el.getBoundingClientRect(), n = Math.round(t.width || this._w), i = Math.round(t.height || this._h);
    if (n === this._w && i === this._h || n < 10 || i < 10) return;
    this._w = n, this._h = i, this._canvas.width = n, this._canvas.height = i, this._svg.setAttribute("width", n), this._svg.setAttribute("height", i), this._sphereSvg.setAttribute("width", n), this._sphereSvg.setAttribute("height", i);
    const r = this._proj.rotate ? this._proj.rotate() : null;
    if (this._extent) {
      const [o, s, a, l] = this._extent, c = Math.min(n, i) * 0.04;
      this._proj.fitExtent(
        [[c, c], [n - c, i - c]],
        { type: "Feature", geometry: {
          type: "Polygon",
          coordinates: [[[o, a], [o, l], [s, l], [s, a], [o, a]]]
        } }
      );
    } else
      this._proj.fitSize([n, i], { type: "Sphere" }), r && this._proj.rotate && this._proj.rotate(r);
    this._path = kn().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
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
  setExtent([t, n, i, r]) {
    this._extent = [t, n, i, r];
    const o = Math.min(this._w, this._h) * 0.04;
    return this._proj.fitExtent(
      [[o, o], [this._w - o, this._h - o]],
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[t, i], [t, r], [n, r], [n, i], [t, i]]]
        }
      }
    ), this._path = kn().projection(this._proj), this._redrawAll(), this;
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
      const r = i.getContext("2d");
      r.drawImage(n, 0, 0), this._bgImageData = r.getImageData(0, 0, n.width, n.height), this._redrawAll();
    }, n.src = t, this;
  }
  /**
   * Paint only the background image through the projection (no field layers).
   * Used when no pcolormesh/contourf layer exists yet.
   */
  _drawBackgroundOnly() {
    if (!this._bgImageData) return;
    const t = Math.min(this._w, wo), n = Math.round(t * (this._h / this._w)), i = this._w / t, r = this._h / n, o = document.createElement("canvas");
    o.width = t, o.height = n;
    const s = o.getContext("2d"), a = s.createImageData(t, n), l = a.data, c = this._bgImageData.width, h = this._bgImageData.height, f = this._bgImageData.data;
    for (let u = 0; u < n; u++)
      for (let p = 0; p < t; p++) {
        const d = (p + 0.5) * i, g = (u + 0.5) * r;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [M, x] = this._proj.translate(), E = this._proj.scale(), j = d - M, G = g - x;
          if (j * j + G * G > E * E) continue;
        }
        const b = this._proj.invert([d, g]);
        if (!b) continue;
        const [m, S] = b;
        if (!isFinite(m) || !isFinite(S)) continue;
        const y = this._proj([m, S]);
        if (y && (Math.abs(y[0] - d) > 1 || Math.abs(y[1] - g) > 1)) continue;
        const w = Math.round((m + 180) / 360 * (c - 1)), v = Math.round((90 - S) / 180 * (h - 1));
        if (w >= 0 && w < c && v >= 0 && v < h) {
          const M = (v * c + w) * 4, x = (u * t + p) * 4;
          l[x] = f[M], l[x + 1] = f[M + 1], l[x + 2] = f[M + 2], l[x + 3] = 255;
        }
      }
    s.putImageData(a, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(o, 0, 0, this._w, this._h);
  }
  _redrawAll() {
    this._path = kn().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path($r()())), this._ctx.clearRect(0, 0, this._w, this._h), this._bgImageData && this._layers.length === 0 && this._drawBackgroundOnly();
    for (const t of this._layers)
      if (t.type === "pcolormesh") {
        const { lons: n, lats: i, field: r, opts: o } = t, s = Ei(n, i, r, o.vmin ?? null, o.vmax ?? null);
        this._rasterize(
          s,
          n,
          i,
          Kt(o.cmap ?? "viridis"),
          o.alpha ?? 0.85,
          null
        ), this._storeField(n, i, s, o);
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
    this._renderGridlines();
    for (const t of this._geoLayers) this._renderGeoLayer(t);
  }
  // Field-fill groups (contourf) go beneath geographic features so
  // coastlines stay visible over the fill; line groups stay on top.
  _insertFieldGroup(t) {
    var i;
    const n = (i = this._featureGroups.find((r) => {
      var o;
      return ((o = r.svgGroup) == null ? void 0 : o.parentNode) === this._svg;
    })) == null ? void 0 : i.svgGroup;
    n ? this._svg.insertBefore(t, n) : this._svg.appendChild(t);
  }
  // Renders contourf bands as an SVG <g>: polygons from the shared contour
  // generator, painted band-0 base → ascending ≥-threshold regions (even-odd
  // keeps holes), with a mask knocking out NaN cells. Band edges are by
  // construction the same rings _renderContourSvg strokes as isolines.
  _renderContourfSvg(t, n, i, r) {
    const {
      cmap: o = "viridis",
      alpha: s = 0.85,
      levels: a = 12,
      vmin: l = null,
      vmax: c = null,
      smoothFactor: h = 4,
      chaikin: f = 2
    } = r, u = Kt(o), p = Ln(t, n, i, {
      levels: a,
      vmin: l,
      vmax: c,
      smoothFactor: h,
      chaikin: f
    }), { rings: d, thresholds: g, nanMask: b, nlon: m, nlat: S, cyclic: y, toLonLat: w } = p, v = g.length + 1, M = this._NS, x = document.createElementNS(M, "g"), E = Math.max(100, this._w * 0.25), j = (T) => {
      let U = "", L = !1, H = null;
      for (let X = 0; X < T.length; X++) {
        const [it, $] = w(T[X][0], T[X][1]), Q = this._proj([it, $]);
        if (!Q || !isFinite(Q[0]) || !isFinite(Q[1])) {
          L = !1, H = null;
          continue;
        }
        if (L && H) {
          const st = Q[0] - H[0], vt = Q[1] - H[1];
          st * st + vt * vt > E * E && (U += "Z", L = !1);
        }
        L ? U += `L${Q[0].toFixed(2)},${Q[1].toFixed(2)}` : (U += `M${Q[0].toFixed(2)},${Q[1].toFixed(2)}`, L = !0), H = Q;
      }
      return L && (U += "Z"), U;
    }, G = Math.min(t[0], t[t.length - 1]), F = Math.max(t[0], t[t.length - 1]), R = Math.min(n[0], n[n.length - 1]), I = Math.max(n[0], n[n.length - 1]), _ = y || F - G >= 359.5 && I - R >= 179 ? { type: "Sphere" } : { type: "Polygon", coordinates: [[
      [G, I],
      [F, I],
      [F, R],
      [G, R],
      [G, I]
    ]] }, N = document.createElementNS(M, "path");
    N.setAttribute("d", this._path(_)), N.setAttribute("fill", `rgb(${u(0).join(",")})`), x.appendChild(N), d.forEach((T, U) => {
      let L = "";
      for (const X of T.polygons) L += j(X);
      if (!L) return;
      const H = document.createElementNS(M, "path");
      H.setAttribute("d", L), H.setAttribute("fill", `rgb(${u((U + 1) / v).join(",")})`), H.setAttribute("fill-rule", "evenodd"), x.appendChild(H);
    }), x.setAttribute("opacity", String(Math.max(0, Math.min(1, s))));
    let A = !1;
    for (let T = 0; T < b.length; T++) if (b[T]) {
      A = !0;
      break;
    }
    if (A) {
      const T = document.createElementNS(M, "defs"), U = document.createElementNS(M, "mask"), L = `tp-nan-${++this._nextId}`;
      U.setAttribute("id", L);
      const H = document.createElementNS(M, "path");
      H.setAttribute("d", this._path(_)), H.setAttribute("fill", "#fff"), U.appendChild(H);
      const X = ($) => $ * (p.wNlon - 1) / (m - 1), it = ($) => $ * (p.wNlat - 1) / (S - 1);
      for (let $ = 0; $ < S - 1; $++)
        for (let Q = 0; Q < m - 1; Q++) {
          if (!b[$ * m + Q]) continue;
          const [st, vt] = w(X(Q), it($)), [Lt, at] = w(X(Q + 1), it($ + 1)), Ct = document.createElementNS(M, "path");
          Ct.setAttribute("d", this._path({ type: "Polygon", coordinates: [[
            [st, vt],
            [Lt, vt],
            [Lt, at],
            [st, at],
            [st, vt]
          ]] })), Ct.setAttribute("fill", "#000"), U.appendChild(Ct);
        }
      T.appendChild(U), x.appendChild(T), x.setAttribute("mask", `url(#${L})`);
    }
    return x;
  }
  // Renders contour isolines as an SVG <g>; shared by contour() and _redrawAll()
  // so the interactive and reprojected paths can never drift apart. Geometry
  // comes from the shared contour generator — identical rings to contourf.
  _renderContourSvg(t, n, i, r) {
    const {
      levels: o = 8,
      cmap: s = null,
      color: a = "rgba(255,255,255,0.75)",
      alpha: l = 0.9,
      vmin: c = null,
      vmax: h = null,
      linewidth: f = 1.2,
      smoothFactor: u = 4,
      chaikin: p = 2
    } = r, d = Ln(t, n, i, {
      levels: o,
      vmin: c,
      vmax: h,
      smoothFactor: u,
      chaikin: p
    }), { rawRings: g, minV: b, range: m, toLonLat: S } = d, y = s ? Kt(s) : null, w = this._NS, v = document.createElementNS(w, "g");
    v.setAttribute("opacity", String(l));
    const M = Math.max(100, this._w * 0.25);
    for (const x of g) {
      const E = Math.max(0, Math.min(1, (x.value - b) / m)), j = y ? `rgb(${y(E).join(",")})` : a;
      for (const G of x.polygons)
        for (const F of Po(G, d.wNlon, d.wNlat)) {
          const R = [];
          let I = [S(F[0][0], F[0][1])];
          for (let C = 0; C < F.length - 1; C++) {
            const _ = S(F[C][0], F[C][1]), N = S(F[C + 1][0], F[C + 1][1]), A = this._proj(_), T = this._proj(N);
            let U = !1;
            if (A && T && isFinite(A[0]) && isFinite(A[1]) && isFinite(T[0]) && isFinite(T[1])) {
              const L = A[0] - T[0], H = A[1] - T[1];
              L * L + H * H > M * M && (U = !0);
            } else
              U = !0;
            U ? (R.push(I), I = [N]) : I.push(N);
          }
          I.length > 0 && R.push(I);
          for (const C of R) {
            if (C.length < 2) continue;
            const _ = p > 0 ? er(C, p).map(([A, T]) => [A, T]) : C, N = document.createElementNS(w, "path");
            N.setAttribute("d", this._path({ type: "LineString", coordinates: _ })), N.setAttribute("fill", "none"), N.setAttribute("stroke", j), N.setAttribute("stroke-width", String(f)), v.appendChild(N);
          }
        }
    }
    return v;
  }
  // ── Internals ─────────────────────────────────────────────────────────────
  /**
   * Rasterise a field to the canvas by inverting the projection pixel-by-pixel.
   * Uses an offscreen canvas at RASTER_CAP resolution, then upscales — so
   * rasterisation cost is bounded regardless of display size.
   */
  _rasterize(t, n, i, r, o, s) {
    const { get: a, nlon: l, nlat: c, minV: h, maxV: f } = t, u = f - h || 1, p = Math.round(Math.max(0, Math.min(1, o)) * 255), d = Math.min(this._w, wo), g = Math.round(d * (this._h / this._w)), b = this._w / d, m = this._h / g, S = document.createElement("canvas");
    S.width = d, S.height = g;
    const y = S.getContext("2d"), w = y.createImageData(d, g), v = w.data;
    for (let M = 0; M < g; M++)
      for (let x = 0; x < d; x++) {
        const E = (x + 0.5) * b, j = (M + 0.5) * m;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [vt, Lt] = this._proj.translate(), at = this._proj.scale(), Ct = E - vt, St = j - Lt;
          if (Ct * Ct + St * St > at * at) continue;
        }
        const G = this._proj.invert([E, j]);
        if (!G) continue;
        const [F, R] = G;
        if (!isFinite(F) || !isFinite(R)) continue;
        const I = this._proj([F, R]);
        if (I && (Math.abs(I[0] - E) > 1 || Math.abs(I[1] - j) > 1)) continue;
        const C = this._bgImageData ? this._bgImageData.width : 0, _ = this._bgImageData ? this._bgImageData.height : 0, N = this._bgImageData ? this._bgImageData.data : null;
        let A = 15, T = 23, U = 42;
        if (N) {
          const vt = Math.round((F + 180) / 360 * (C - 1)), Lt = Math.round((90 - R) / 180 * (_ - 1));
          if (vt >= 0 && vt < C && Lt >= 0 && Lt < _) {
            const at = (Lt * C + vt) * 4;
            A = N[at], T = N[at + 1], U = N[at + 2];
          }
        }
        const L = (M * d + x) * 4, H = xi(F, R, n, i, a, l, c);
        if (isNaN(H)) {
          v[L] = A, v[L + 1] = T, v[L + 2] = U, v[L + 3] = N ? 255 : 0;
          continue;
        }
        let X = (H - h) / u;
        s != null && s > 1 && (X = Math.floor(X * s) / s);
        const [it, $, Q] = r(Math.max(0, Math.min(1, X))), st = p / 255;
        v[L] = Math.round(it * st + A * (1 - st)), v[L + 1] = Math.round($ * st + T * (1 - st)), v[L + 2] = Math.round(Q * st + U * (1 - st)), v[L + 3] = N ? 255 : p;
      }
    y.putImageData(w, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(S, 0, 0, this._w, this._h);
  }
  _storeField(t, n, i, r) {
    this._fieldData = {
      lons: t,
      lats: n,
      get: i.get,
      nlon: i.nlon,
      nlat: i.nlat,
      minV: i.minV,
      maxV: i.maxV,
      name: r.name ?? null,
      units: r.units ?? null
    };
  }
  _drop(t) {
    var n;
    (n = t.svgGroup) == null || n.remove();
  }
  _onMove(t) {
    if (!this._tip || !this._fieldData) return;
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, r = t.clientY - n.top;
    if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
      const [S, y] = this._proj.translate(), w = this._proj.scale(), v = i - S, M = r - y;
      if (v * v + M * M > w * w) {
        this._tip.style.display = "none";
        return;
      }
    }
    const o = this._proj.invert([i, r]);
    if (!o) {
      this._tip.style.display = "none";
      return;
    }
    const [s, a] = o;
    if (!isFinite(s) || !isFinite(a)) {
      this._tip.style.display = "none";
      return;
    }
    const l = this._proj([s, a]);
    if (l && (Math.abs(l[0] - i) > 1 || Math.abs(l[1] - r) > 1)) {
      this._tip.style.display = "none";
      return;
    }
    const c = this._fieldData, h = xi(s, a, c.lons, c.lats, c.get, c.nlon, c.nlat);
    if (isNaN(h)) {
      this._tip.style.display = "none";
      return;
    }
    const f = Math.abs(c.maxV - c.minV) < 2 ? 3 : 2, u = h.toFixed(f) + (c.units ? ` ${c.units}` : ""), p = c.name ? `${c.name}: ${u}` : u;
    this._tip.textContent = `${p}
Lat ${a.toFixed(2)}°  Lon ${s.toFixed(2)}°`, this._tip.style.display = "block";
    let d = i + 14, g = r - 8;
    const b = this._tip.offsetWidth, m = this._tip.offsetHeight;
    d + b > this._w && (d = i - b - 8), g + m > this._h && (g = r - m), g < 0 && (g = 4), this._tip.style.left = `${d}px`, this._tip.style.top = `${g}px`;
  }
}
function xi(e, t, n, i, r, o, s) {
  const a = (e - n[0]) / (n[o - 1] - n[0]), l = (t - i[0]) / (i[s - 1] - i[0]);
  if (a < 0 || a > 1 || l < 0 || l > 1) return NaN;
  const c = a * (o - 1), h = l * (s - 1), f = Math.max(0, Math.floor(c)), u = Math.min(f + 1, o - 1), p = Math.max(0, Math.floor(h)), d = Math.min(p + 1, s - 1), g = c - f, b = h - p, m = r(p, f), S = r(p, u), y = r(d, f), w = r(d, u);
  return isNaN(m) || isNaN(S) || isNaN(y) || isNaN(w) ? NaN : m * (1 - g) * (1 - b) + S * g * (1 - b) + y * (1 - g) * b + w * g * b;
}
function Ei(e, t, n, i, r) {
  const o = e.length, s = t.length, l = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array) && !(n[0] instanceof Float64Array) ? (f, u) => n[f * o + u] : (f, u) => n[f][u];
  let c = i, h = r;
  if (c == null || h == null) {
    c = 1 / 0, h = -1 / 0;
    for (let f = 0; f < s; f++)
      for (let u = 0; u < o; u++) {
        const p = l(f, u);
        isNaN(p) || (p < c && (c = p), p > h && (h = p));
      }
  }
  return { get: l, nlon: o, nlat: s, minV: c ?? 0, maxV: h ?? 1 };
}
function jn(e, t, n) {
  const i = [], r = Math.floor((t - e) / n + 1e-9);
  for (let o = 0; o <= r; o++) i.push(e + o * n);
  return i[i.length - 1] < t - 1e-9 && i.push(t), i;
}
function Mi(e) {
  return !e || e === "-" || e === "solid" ? null : {
    "--": "6,4",
    dashed: "6,4",
    ":": "1,3",
    dotted: "1,3",
    "-.": "6,3,1,3",
    dashdot: "6,3,1,3"
  }[e] ?? e;
}
function Eh(e, t) {
  let n = ((e + 180) % 360 + 360) % 360 - 180;
  return Math.abs(n) < 1e-9 || Math.abs(Math.abs(n) - 180) < 1e-9 ? `${ti(Math.abs(n), t)}` : `${ti(Math.abs(n), t)}${n > 0 ? "E" : "W"}`;
}
function Mh(e, t) {
  return Math.abs(e) < 1e-9 ? `${ti(0, t)}` : `${ti(Math.abs(e), t)}${e > 0 ? "N" : "S"}`;
}
function ti(e, t) {
  if (!t) return `${Math.round(e * 100) / 100}°`;
  const n = Math.floor(e), i = (e - n) * 60, r = Math.floor(i), o = Math.round((i - r) * 60);
  return o === 0 && r === 0 ? `${n}°` : o === 0 ? `${n}°${r}′` : `${n}°${r}′${o}″`;
}
function _h(e, t) {
  if (e.length < 2) return e;
  const n = [e[0]];
  for (let i = 1; i < e.length; i++) {
    const r = Kc(e[i - 1], e[i]), o = qc(e[i - 1], e[i]) / Math.PI, s = Math.max(2, Math.ceil(t * o));
    for (let a = 1; a <= s; a++) n.push(r(a / s));
  }
  return n;
}
function vo(e, t, n, i, r) {
  const [o, s] = t;
  if (r === "s") {
    const l = document.createElementNS(e, "rect");
    return l.setAttribute("x", String(o - n)), l.setAttribute("y", String(s - n)), l.setAttribute("width", String(n * 2)), l.setAttribute("height", String(n * 2)), l.setAttribute("fill", i), l;
  }
  if (r === "^" || r === "v") {
    const l = r === "^" ? -1 : 1, c = document.createElementNS(e, "polygon");
    return c.setAttribute(
      "points",
      `${o},${s + l * n} ${o - n},${s - l * n} ${o + n},${s - l * n}`
    ), c.setAttribute("fill", i), c;
  }
  if (r === "*") {
    const l = [];
    for (let h = 0; h < 10; h++) {
      const f = h % 2 === 0 ? n : n * 0.42, u = -Math.PI / 2 + h * Math.PI / 5;
      l.push(`${o + f * Math.cos(u)},${s + f * Math.sin(u)}`);
    }
    const c = document.createElementNS(e, "polygon");
    return c.setAttribute("points", l.join(" ")), c.setAttribute("fill", i), c;
  }
  if (r === "x" || r === "+") {
    const l = document.createElementNS(e, "path"), c = r === "x" ? `M${o - n},${s - n}L${o + n},${s + n}M${o + n},${s - n}L${o - n},${s + n}` : `M${o - n},${s}L${o + n},${s}M${o},${s - n}L${o},${s + n}`;
    return l.setAttribute("d", c), l.setAttribute("stroke", i), l.setAttribute("stroke-width", "2"), l.setAttribute("fill", "none"), l;
  }
  const a = document.createElementNS(e, "circle");
  return a.setAttribute("cx", String(o)), a.setAttribute("cy", String(s)), a.setAttribute("r", String(n)), a.setAttribute("fill", i), a;
}
const kh = 1145851988, Gh = 1179406420;
async function Ch(e) {
  const t = await As(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  if (i += 4, r !== kh)
    throw new Error(`unpackField: unexpected magic 0x${r.toString(16)} (expected TPLD)`);
  const a = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const l = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const c = new Float32Array(t.slice(i, i + s * o * 4));
  i += s * o * 4;
  const h = n.getUint32(i, !0);
  i += 4;
  const f = JSON.parse(Ki(new Uint8Array(t, i, h)));
  return { lons: a, lats: l, field: c, nlon: o, nlat: s, ...f };
}
async function Ih(e) {
  const t = await As(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  i += 4;
  const a = n.getUint32(i, !0);
  if (i += 4, r !== Gh)
    throw new Error(`unpackFrames: unexpected magic 0x${r.toString(16)} (expected TPLF)`);
  const l = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const c = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const h = n.getUint32(i, !0);
  i += 4;
  const f = new Uint8Array(t, i, h), u = [];
  let p = 0;
  for (let y = 0; y < a; y++) {
    const w = f[p] | f[p + 1] << 8;
    p += 2, u.push(Ki(f.slice(p, p + w))), p += w;
  }
  i += h;
  const d = s * o, g = new Float32Array(t.slice(i, i + a * d * 4));
  i += a * d * 4;
  const b = n.getUint32(i, !0);
  i += 4;
  const m = JSON.parse(Ki(new Uint8Array(t, i, b))), S = Array.from({ length: a }, (y, w) => ({
    field: g.subarray(w * d, (w + 1) * d),
    coord_value: u[w],
    frame: w
  }));
  return { lons: l, lats: c, nlon: o, nlat: s, frames: S, ...m };
}
async function As(e) {
  const t = typeof e == "string" ? (() => {
    const r = atob(e), o = new Uint8Array(r.length);
    for (let s = 0; s < r.length; s++) o[s] = r.charCodeAt(s);
    return o;
  })() : new Uint8Array(e.buffer ?? e), n = new DecompressionStream("gzip"), i = n.writable.getWriter();
  return i.write(t), i.close(), new Response(n.readable).arrayBuffer();
}
const Ki = (e) => new TextDecoder().decode(e);
async function Uh(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const w = await fetch(e);
    if (!w.ok) throw new Error(`unpackGeoTiff: HTTP ${w.status} fetching ${e}`);
    i = await w.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const o = await (await n(i)).getImage(), s = o.getWidth(), a = o.getHeight(), [l, c, h, f] = o.getBoundingBox(), p = (await o.readRasters({ interleave: !1 }))[0], d = o.getGDALNoData(), g = (h - l) / s, b = (f - c) / a, m = Array.from({ length: s }, (w, v) => l + (v + 0.5) * g), S = Array.from({ length: a }, (w, v) => f - (v + 0.5) * b), y = new Float32Array(a * s);
  for (let w = 0; w < y.length; w++) {
    const v = p[w];
    y[w] = d !== null && v === d ? NaN : v;
  }
  return {
    lons: m,
    lats: S,
    field: y,
    nlon: s,
    nlat: a,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
function Dh(e) {
  let t = 1 / 0, n = -1 / 0;
  const i = (r) => {
    r == null || Number.isNaN(r) || (r < t && (t = r), r > n && (n = r));
  };
  if (Array.isArray(e) && Array.isArray(e[0]))
    for (const r of e) for (const o of r) i(o);
  else
    for (let r = 0; r < e.length; r++) i(e[r]);
  return !Number.isFinite(t) || !Number.isFinite(n) ? [0, 1] : t === n ? [t - 1, n + 1] : [t, n];
}
const Fh = {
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
class Oh {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...Fh, ...n }, this._build(), this.update(n);
  }
  // ── scale machinery ───────────────────────────────────────────────────────
  // Data value ↔ normalized [0,1] position on the bar. Linear scales map
  // directly; non-linear scales apply their transform on top.
  _makeScale(t, n) {
    const i = this._opts, r = n - t;
    if (i.scale === "log") {
      if (t <= 0 || n <= 0)
        return console.warn("Colorbar: log scale requires vmin > 0 — falling back to linear"), { norm: (a) => (a - t) / r, inv: (a) => t + a * r };
      const o = Math.log10(t), s = Math.log10(n);
      return {
        norm: (a) => (Math.log10(a) - o) / (s - o),
        inv: (a) => Math.pow(10, o + a * (s - o))
      };
    }
    if (i.scale === "sqrt") {
      const o = Math.sqrt(Math.max(t, 0)), s = Math.sqrt(n);
      return {
        norm: (a) => (Math.sqrt(a) - o) / (s - o),
        inv: (a) => Math.pow(o + a * (s - o), 2)
      };
    }
    if (i.scale === "power") {
      const o = i.power;
      return {
        norm: (s) => (Math.pow(s, o) - Math.pow(t, o)) / (Math.pow(n, o) - Math.pow(t, o)),
        inv: (s) => Math.pow(Math.pow(t, o) + s * (Math.pow(n, o) - Math.pow(t, o)), 1 / o)
      };
    }
    if (i.scale === "symlog") {
      const o = Math.abs(i.linthresh) || 1, s = (c) => Math.sign(c) * Math.log10(1 + Math.abs(c) / o), a = s(t), l = s(n);
      return {
        norm: (c) => (s(c) - a) / (l - a),
        inv: (c) => {
          const h = a + c * (l - a), f = Math.sign(h), u = Math.abs(h);
          return f * o * (Math.pow(10, u) - 1);
        }
      };
    }
    return { norm: (o) => (o - t) / r, inv: (o) => t + o * r };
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
    const { cmap: r, vmin: o, vmax: s, label: a = "", ticks: l, orientation: c } = this._opts;
    if (r == null || o == null || s == null) return;
    const h = Kt(r), f = this._makeScale(o, s), u = this._canvas.getContext("2d"), p = this._canvas.width, d = this._canvas.height;
    u.clearRect(0, 0, p, d);
    const g = c !== "vertical", b = g ? p : d;
    for (let w = 0; w < b; w++) {
      const v = w / (b - 1), M = g ? v : 1 - v;
      f.inv(M);
      const [x, E, j] = h(M);
      u.fillStyle = `rgb(${x},${E},${j})`, g ? u.fillRect(w, 0, 1, d) : u.fillRect(0, w, p, 1);
    }
    this._ticksEl.replaceChildren();
    const m = Math.abs(s - o) < 2 ? 2 : 1, S = Array.isArray(l) ? l : null, y = S ? S.length : typeof l == "number" ? l : 5;
    for (let w = 0; w < y; w++) {
      const v = S ? S[w] : f.inv(w / (y - 1)), M = document.createElement("span");
      M.textContent = this._opts.format ? this._opts.format(v) : v.toFixed(m), this._ticksEl.appendChild(M);
    }
    this._labelEl.textContent = a, this._labelEl.style.display = a ? "block" : "none";
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
export {
  yh as BarbLayer,
  Oh as Colorbar,
  Ah as ColormapGroups,
  pi as Colormaps,
  Ec as ContourLayer,
  ki as FEATURE_URLS,
  Ph as Features,
  vc as FieldLayer,
  Th as GeoMap,
  Rh as GeoSphere,
  Sh as PROJECTION_NAMES,
  gh as QuiverLayer,
  jc as featureUrl,
  Dh as fieldExtent,
  Kt as resolveColormap,
  Ch as unpackField,
  Ih as unpackFrames,
  Uh as unpackGeoTiff
};
