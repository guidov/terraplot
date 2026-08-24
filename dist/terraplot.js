var nr = (e) => {
  throw TypeError(e);
};
var Bn = (e, t, n) => t.has(e) || nr("Cannot " + n);
var P = (e, t, n) => (Bn(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Jt = (e, t, n) => t.has(e) ? nr("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), zt = (e, t, n, i) => (Bn(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), Ue = (e, t, n) => (Bn(e, t, "access private method"), n);
import * as et from "three";
import { Controls as vs, Vector3 as ht, MOUSE as ke, TOUCH as Se, Quaternion as ir, Spherical as rr, Vector2 as It, Ray as Es, Plane as Ss, MathUtils as lo, InstancedBufferGeometry as xs, Float32BufferAttribute as or, InstancedInterleavedBuffer as pi, InterleavedBufferAttribute as xe, WireframeGeometry as Ms, Box3 as Li, Sphere as fo, ShaderMaterial as _s, ShaderLib as Sn, UniformsUtils as ho, UniformsLib as xn, Mesh as ks, Vector4 as en, Line3 as Gs, Matrix4 as Fs } from "three";
const sr = { type: "change" }, Hi = { type: "start" }, uo = { type: "end" }, sn = new Es(), ar = new Ss(), js = Math.cos(70 * lo.DEG2RAD), ft = new ht(), kt = 2 * Math.PI, rt = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, Qn = 1e-6;
class Ns extends vs {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = rt.NONE, this.target = new ht(), this.cursor = new ht(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: ke.ROTATE, MIDDLE: ke.DOLLY, RIGHT: ke.PAN }, this.touches = { ONE: Se.ROTATE, TWO: Se.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new ht(), this._lastQuaternion = new ir(), this._lastTargetPosition = new ht(), this._quat = new ir().setFromUnitVectors(t.up, new ht(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new rr(), this._sphericalDelta = new rr(), this._scale = 1, this._panOffset = new ht(), this._rotateStart = new It(), this._rotateEnd = new It(), this._rotateDelta = new It(), this._panStart = new It(), this._panEnd = new It(), this._panDelta = new It(), this._dollyStart = new It(), this._dollyEnd = new It(), this._dollyDelta = new It(), this._dollyDirection = new ht(), this._mouse = new It(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = As.bind(this), this._onPointerDown = Ps.bind(this), this._onPointerUp = Rs.bind(this), this._onContextMenu = Ls.bind(this), this._onMouseWheel = Is.bind(this), this._onKeyDown = Us.bind(this), this._onTouchStart = Ds.bind(this), this._onTouchMove = Os.bind(this), this._onMouseDown = Ts.bind(this), this._onMouseMove = Cs.bind(this), this._interceptControlDown = Hs.bind(this), this._interceptControlUp = Js.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(sr), this.update(), this.state = rt.NONE;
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
    ft.copy(n).sub(this.target), ft.applyQuaternion(this._quat), this._spherical.setFromVector3(ft), this.autoRotate && this.state === rt.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, r = this.maxAzimuthAngle;
    isFinite(i) && isFinite(r) && (i < -Math.PI ? i += kt : i > Math.PI && (i -= kt), r < -Math.PI ? r += kt : r > Math.PI && (r -= kt), i <= r ? this._spherical.theta = Math.max(i, Math.min(r, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + r) / 2 ? Math.max(i, this._spherical.theta) : Math.min(r, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let o = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const s = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), o = s != this._spherical.radius;
    }
    if (ft.setFromSpherical(this._spherical), ft.applyQuaternion(this._quatInverse), n.copy(this.target).add(ft), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let s = null;
      if (this.object.isPerspectiveCamera) {
        const a = ft.length();
        s = this._clampDistance(a * this._scale);
        const l = a - s;
        this.object.position.addScaledVector(this._dollyDirection, l), this.object.updateMatrixWorld(), o = !!l;
      } else if (this.object.isOrthographicCamera) {
        const a = new ht(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const l = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), o = l !== this.object.zoom;
        const c = new ht(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(a), this.object.updateMatrixWorld(), s = ft.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      s !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position) : (sn.origin.copy(this.object.position), sn.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(sn.direction)) < js ? this.object.lookAt(this.target) : (ar.setFromNormalAndCoplanarPoint(this.object.up, this.target), sn.intersectPlane(ar, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const s = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), s !== this.object.zoom && (this.object.updateProjectionMatrix(), o = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, o || this._lastPosition.distanceToSquared(this.object.position) > Qn || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Qn || this._lastTargetPosition.distanceToSquared(this.target) > Qn ? (this.dispatchEvent(sr), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? kt / 60 * this.autoRotateSpeed * t : kt / 60 / 60 * this.autoRotateSpeed;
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
    ft.setFromMatrixColumn(n, 0), ft.multiplyScalar(-t), this._panOffset.add(ft);
  }
  _panUp(t, n) {
    this.screenSpacePanning === !0 ? ft.setFromMatrixColumn(n, 1) : (ft.setFromMatrixColumn(n, 0), ft.crossVectors(this.object.up, ft)), ft.multiplyScalar(t), this._panOffset.add(ft);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, n) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const r = this.object.position;
      ft.copy(r).sub(this.target);
      let o = ft.length();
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
    this._rotateLeft(kt * this._rotateDelta.x / n.clientHeight), this._rotateUp(kt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(kt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-kt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(kt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-kt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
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
    this._rotateLeft(kt * this._rotateDelta.x / n.clientHeight), this._rotateUp(kt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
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
    n === void 0 && (n = new It(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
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
function Ps(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function As(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Rs(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(uo), this.state = rt.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function Ts(e) {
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
    case ke.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = rt.DOLLY;
      break;
    case ke.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = rt.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = rt.ROTATE;
      }
      break;
    case ke.PAN:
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
  this.state !== rt.NONE && this.dispatchEvent(Hi);
}
function Cs(e) {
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
function Is(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== rt.NONE || (e.preventDefault(), this.dispatchEvent(Hi), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(uo));
}
function Us(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Ds(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case Se.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = rt.TOUCH_ROTATE;
          break;
        case Se.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = rt.TOUCH_PAN;
          break;
        default:
          this.state = rt.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case Se.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = rt.TOUCH_DOLLY_PAN;
          break;
        case Se.DOLLY_ROTATE:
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
  this.state !== rt.NONE && this.dispatchEvent(Hi);
}
function Os(e) {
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
function Ls(e) {
  this.enabled !== !1 && e.preventDefault();
}
function Hs(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Js(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const cr = new Li(), an = new ht();
class Ji extends xs {
  /**
   * Constructs a new line segments geometry.
   */
  constructor() {
    super(), this.isLineSegmentsGeometry = !0, this.type = "LineSegmentsGeometry";
    const t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], n = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], i = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
    this.setIndex(i), this.setAttribute("position", new or(t, 3)), this.setAttribute("uv", new or(n, 2));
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
    const i = new pi(n, 6, 1);
    return this.setAttribute("instanceStart", new xe(i, 3, 0)), this.setAttribute("instanceEnd", new xe(i, 3, 3)), this.instanceCount = this.attributes.instanceStart.count, this.computeBoundingBox(), this.computeBoundingSphere(), this;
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
    const i = new pi(n, 6, 1);
    return this.setAttribute("instanceColorStart", new xe(i, 3, 0)), this.setAttribute("instanceColorEnd", new xe(i, 3, 3)), this;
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
    return this.fromWireframeGeometry(new Ms(t.geometry)), this;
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
    this.boundingBox === null && (this.boundingBox = new Li());
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    t !== void 0 && n !== void 0 && (this.boundingBox.setFromBufferAttribute(t), cr.setFromBufferAttribute(n), this.boundingBox.union(cr));
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new fo()), this.boundingBox === null && this.computeBoundingBox();
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    if (t !== void 0 && n !== void 0) {
      const i = this.boundingSphere.center;
      this.boundingBox.getCenter(i);
      let r = 0;
      for (let o = 0, s = t.count; o < s; o++)
        an.fromBufferAttribute(t, o), r = Math.max(r, i.distanceToSquared(an)), an.fromBufferAttribute(n, o), r = Math.max(r, i.distanceToSquared(an));
      this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.", this);
    }
  }
  toJSON() {
  }
}
xn.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new It(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 }
  // todo FIX - maybe change to totalSize
};
Sn.line = {
  uniforms: ho.merge([
    xn.common,
    xn.fog,
    xn.line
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
class Zi extends _s {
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
      uniforms: ho.clone(Sn.line.uniforms),
      vertexShader: Sn.line.vertexShader,
      fragmentShader: Sn.line.fragmentShader,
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
const Xn = new en(), lr = new ht(), fr = new ht(), gt = new en(), bt = new en(), Vt = new en(), $n = new ht(), ti = new Fs(), wt = new Gs(), hr = new ht(), cn = new Li(), ln = new fo(), qt = new en();
let Qt, be;
function ur(e, t, n) {
  return qt.set(0, 0, -t, 1).applyMatrix4(e.projectionMatrix), qt.multiplyScalar(1 / qt.w), qt.x = be / n.width, qt.y = be / n.height, qt.applyMatrix4(e.projectionMatrixInverse), qt.multiplyScalar(1 / qt.w), Math.abs(Math.max(qt.x, qt.y));
}
function Zs(e, t) {
  const n = e.matrixWorld, i = e.geometry, r = i.attributes.instanceStart, o = i.attributes.instanceEnd, s = Math.min(i.instanceCount, r.count);
  for (let a = 0, l = s; a < l; a++) {
    wt.start.fromBufferAttribute(r, a), wt.end.fromBufferAttribute(o, a), wt.applyMatrix4(n);
    const c = new ht(), f = new ht();
    Qt.distanceSqToSegment(wt.start, wt.end, f, c), f.distanceTo(c) < be * 0.5 && t.push({
      point: f,
      pointOnLine: c,
      distance: Qt.origin.distanceTo(f),
      object: e,
      face: null,
      faceIndex: a,
      uv: null,
      uv1: null
    });
  }
}
function Ys(e, t, n) {
  const i = t.projectionMatrix, o = e.material.resolution, s = e.matrixWorld, a = e.geometry, l = a.attributes.instanceStart, c = a.attributes.instanceEnd, f = Math.min(a.instanceCount, l.count), h = -t.near;
  Qt.at(1, Vt), Vt.w = 1, Vt.applyMatrix4(t.matrixWorldInverse), Vt.applyMatrix4(i), Vt.multiplyScalar(1 / Vt.w), Vt.x *= o.x / 2, Vt.y *= o.y / 2, Vt.z = 0, $n.copy(Vt), ti.multiplyMatrices(t.matrixWorldInverse, s);
  for (let u = 0, d = f; u < d; u++) {
    if (gt.fromBufferAttribute(l, u), bt.fromBufferAttribute(c, u), gt.w = 1, bt.w = 1, gt.applyMatrix4(ti), bt.applyMatrix4(ti), gt.z > h && bt.z > h)
      continue;
    if (gt.z > h) {
      const w = gt.z - bt.z, y = (gt.z - h) / w;
      gt.lerp(bt, y);
    } else if (bt.z > h) {
      const w = bt.z - gt.z, y = (bt.z - h) / w;
      bt.lerp(gt, y);
    }
    gt.applyMatrix4(i), bt.applyMatrix4(i), gt.multiplyScalar(1 / gt.w), bt.multiplyScalar(1 / bt.w), gt.x *= o.x / 2, gt.y *= o.y / 2, bt.x *= o.x / 2, bt.y *= o.y / 2, wt.start.copy(gt), wt.start.z = 0, wt.end.copy(bt), wt.end.z = 0;
    const g = wt.closestPointToPointParameter($n, !0);
    wt.at(g, hr);
    const m = lo.lerp(gt.z, bt.z, g), b = m >= -1 && m <= 1, v = $n.distanceTo(hr) < be * 0.5;
    if (b && v) {
      wt.start.fromBufferAttribute(l, u), wt.end.fromBufferAttribute(c, u), wt.start.applyMatrix4(s), wt.end.applyMatrix4(s);
      const w = new ht(), y = new ht();
      Qt.distanceSqToSegment(wt.start, wt.end, y, w), n.push({
        point: y,
        pointOnLine: w,
        distance: Qt.origin.distanceTo(y),
        object: e,
        face: null,
        faceIndex: u,
        uv: null,
        uv1: null
      });
    }
  }
}
class po extends ks {
  /**
   * Constructs a new wide line.
   *
   * @param {LineSegmentsGeometry} [geometry] - The line geometry.
   * @param {LineMaterial} [material] - The line material.
   */
  constructor(t = new Ji(), n = new Zi({ color: Math.random() * 16777215 })) {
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
      lr.fromBufferAttribute(n, s), fr.fromBufferAttribute(i, s), r[a] = a === 0 ? 0 : r[a - 1], r[a + 1] = r[a] + lr.distanceTo(fr);
    const o = new pi(r, 2, 1);
    return t.setAttribute("instanceDistanceStart", new xe(o, 1, 0)), t.setAttribute("instanceDistanceEnd", new xe(o, 1, 1)), this;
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
    Qt = t.ray;
    const s = this.matrixWorld, a = this.geometry, l = this.material;
    be = l.linewidth + o, a.boundingSphere === null && a.computeBoundingSphere(), ln.copy(a.boundingSphere).applyMatrix4(s);
    let c;
    if (i)
      c = be * 0.5;
    else {
      const h = Math.max(r.near, ln.distanceToPoint(Qt.origin));
      c = ur(r, h, l.resolution);
    }
    if (ln.radius += c, Qt.intersectsSphere(ln) === !1)
      return;
    a.boundingBox === null && a.computeBoundingBox(), cn.copy(a.boundingBox).applyMatrix4(s);
    let f;
    if (i)
      f = be * 0.5;
    else {
      const h = Math.max(r.near, cn.distanceToPoint(Qt.origin));
      f = ur(r, h, l.resolution);
    }
    cn.expandByScalar(f), Qt.intersectsBox(cn) !== !1 && (i ? Zs(this, n) : Ys(this, r, n));
  }
  onBeforeRender(t) {
    const n = this.material.uniforms;
    n && n.resolution && (t.getViewport(Xn), this.material.uniforms.resolution.value.set(Xn.z, Xn.w));
  }
}
function Z(e) {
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
const ei = {
  algae: Y(Z("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: Y(Z("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: Y(Z("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: Y(Z("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: Y(Z("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: Y(Z("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: Y(Z("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: Y(Z("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: Y(Z("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: Y(Z("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: Y(Z("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: Y(Z("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: Y(Z("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: Y(Z("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: Y(Z("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: Y(Z("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: Y(Z("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: Y(Z("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: Y(Z("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: Y(Z("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: Y(Z("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: Y(Z("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: Y(Z("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: Y(Z("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: Y(Z("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: Y(Z("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: Y(Z("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: Y(Z("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: Y(Z("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: Y(Z("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: Y(Z("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: Y(Z("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: Y(Z("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: Y(Z("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: Y(Z("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: Y(Z("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: Y(Z("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: Y(Z("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: Y(Z("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: Y(Z("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: Y(Z("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: Y(Z("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: Y(Z("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: Y(Z("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function Mt(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function Yi(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function mo(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function nn() {
}
var qe = 0.7, Gn = 1 / qe, Ge = "\\s*([+-]?\\d+)\\s*", Ke = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", ee = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", Ws = /^#([0-9a-f]{3,8})$/, zs = new RegExp(`^rgb\\(${Ge},${Ge},${Ge}\\)$`), Vs = new RegExp(`^rgb\\(${ee},${ee},${ee}\\)$`), qs = new RegExp(`^rgba\\(${Ge},${Ge},${Ge},${Ke}\\)$`), Ks = new RegExp(`^rgba\\(${ee},${ee},${ee},${Ke}\\)$`), Bs = new RegExp(`^hsl\\(${Ke},${ee},${ee}\\)$`), Qs = new RegExp(`^hsla\\(${Ke},${ee},${ee},${Ke}\\)$`), dr = {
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
Yi(nn, Wi, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: pr,
  // Deprecated! Use color.formatHex.
  formatHex: pr,
  formatHex8: Xs,
  formatHsl: $s,
  formatRgb: mr,
  toString: mr
});
function pr() {
  return this.rgb().formatHex();
}
function Xs() {
  return this.rgb().formatHex8();
}
function $s() {
  return go(this).formatHsl();
}
function mr() {
  return this.rgb().formatRgb();
}
function Wi(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = Ws.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? gr(t) : n === 3 ? new jt(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? fn(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? fn(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = zs.exec(e)) ? new jt(t[1], t[2], t[3], 1) : (t = Vs.exec(e)) ? new jt(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = qs.exec(e)) ? fn(t[1], t[2], t[3], t[4]) : (t = Ks.exec(e)) ? fn(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = Bs.exec(e)) ? wr(t[1], t[2] / 100, t[3] / 100, 1) : (t = Qs.exec(e)) ? wr(t[1], t[2] / 100, t[3] / 100, t[4]) : dr.hasOwnProperty(e) ? gr(dr[e]) : e === "transparent" ? new jt(NaN, NaN, NaN, 0) : null;
}
function gr(e) {
  return new jt(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function fn(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new jt(e, t, n, i);
}
function ta(e) {
  return e instanceof nn || (e = Wi(e)), e ? (e = e.rgb(), new jt(e.r, e.g, e.b, e.opacity)) : new jt();
}
function Fn(e, t, n, i) {
  return arguments.length === 1 ? ta(e) : new jt(e, t, n, i ?? 1);
}
function jt(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
Yi(jt, Fn, mo(nn, {
  brighter(e) {
    return e = e == null ? Gn : Math.pow(Gn, e), new jt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? qe : Math.pow(qe, e), new jt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new jt(ye(this.r), ye(this.g), ye(this.b), jn(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: br,
  // Deprecated! Use color.formatHex.
  formatHex: br,
  formatHex8: ea,
  formatRgb: yr,
  toString: yr
}));
function br() {
  return `#${me(this.r)}${me(this.g)}${me(this.b)}`;
}
function ea() {
  return `#${me(this.r)}${me(this.g)}${me(this.b)}${me((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function yr() {
  const e = jn(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${ye(this.r)}, ${ye(this.g)}, ${ye(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function jn(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function ye(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function me(e) {
  return e = ye(e), (e < 16 ? "0" : "") + e.toString(16);
}
function wr(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Yt(e, t, n, i);
}
function go(e) {
  if (e instanceof Yt) return new Yt(e.h, e.s, e.l, e.opacity);
  if (e instanceof nn || (e = Wi(e)), !e) return new Yt();
  if (e instanceof Yt) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, r = Math.min(t, n, i), o = Math.max(t, n, i), s = NaN, a = o - r, l = (o + r) / 2;
  return a ? (t === o ? s = (n - i) / a + (n < i) * 6 : n === o ? s = (i - t) / a + 2 : s = (t - n) / a + 4, a /= l < 0.5 ? o + r : 2 - o - r, s *= 60) : a = l > 0 && l < 1 ? 0 : s, new Yt(s, a, l, e.opacity);
}
function na(e, t, n, i) {
  return arguments.length === 1 ? go(e) : new Yt(e, t, n, i ?? 1);
}
function Yt(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
Yi(Yt, na, mo(nn, {
  brighter(e) {
    return e = e == null ? Gn : Math.pow(Gn, e), new Yt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? qe : Math.pow(qe, e), new Yt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, r = 2 * n - i;
    return new jt(
      ni(e >= 240 ? e - 240 : e + 120, r, i),
      ni(e, r, i),
      ni(e < 120 ? e + 240 : e - 120, r, i),
      this.opacity
    );
  },
  clamp() {
    return new Yt(vr(this.h), hn(this.s), hn(this.l), jn(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = jn(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${vr(this.h)}, ${hn(this.s) * 100}%, ${hn(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function vr(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function hn(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function ni(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function ia(e, t, n, i, r) {
  var o = e * e, s = o * e;
  return ((1 - 3 * e + 3 * o - s) * t + (4 - 6 * o + 3 * s) * n + (1 + 3 * e + 3 * o - 3 * s) * i + s * r) / 6;
}
function ra(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), r = e[i], o = e[i + 1], s = i > 0 ? e[i - 1] : 2 * r - o, a = i < t - 1 ? e[i + 2] : 2 * o - r;
    return ia((n - i / t) * t, s, r, o, a);
  };
}
const bo = (e) => () => e;
function oa(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function sa(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function aa(e) {
  return (e = +e) == 1 ? yo : function(t, n) {
    return n - t ? sa(t, n, e) : bo(isNaN(t) ? n : t);
  };
}
function yo(e, t) {
  var n = t - e;
  return n ? oa(e, n) : bo(isNaN(e) ? t : e);
}
(function e(t) {
  var n = aa(t);
  function i(r, o) {
    var s = n((r = Fn(r)).r, (o = Fn(o)).r), a = n(r.g, o.g), l = n(r.b, o.b), c = yo(r.opacity, o.opacity);
    return function(f) {
      return r.r = s(f), r.g = a(f), r.b = l(f), r.opacity = c(f), r + "";
    };
  }
  return i.gamma = e, i;
})(1);
function ca(e) {
  return function(t) {
    var n = t.length, i = new Array(n), r = new Array(n), o = new Array(n), s, a;
    for (s = 0; s < n; ++s)
      a = Fn(t[s]), i[s] = a.r || 0, r[s] = a.g || 0, o[s] = a.b || 0;
    return i = e(i), r = e(r), o = e(o), a.opacity = 1, function(l) {
      return a.r = i(l), a.g = r(l), a.b = o(l), a + "";
    };
  };
}
var la = ca(ra);
const Ht = (e) => la(e[e.length - 1]);
var fa = new Array(3).concat(
  "d8b365f5f5f55ab4ac",
  "a6611adfc27d80cdc1018571",
  "a6611adfc27df5f5f580cdc1018571",
  "8c510ad8b365f6e8c3c7eae55ab4ac01665e",
  "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e",
  "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e",
  "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e",
  "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30",
  "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30"
).map(Mt);
const Er = Ht(fa);
var ha = new Array(3).concat(
  "ef8a62f7f7f767a9cf",
  "ca0020f4a58292c5de0571b0",
  "ca0020f4a582f7f7f792c5de0571b0",
  "b2182bef8a62fddbc7d1e5f067a9cf2166ac",
  "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac",
  "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac",
  "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac",
  "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061",
  "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061"
).map(Mt);
const Sr = Ht(ha);
var ua = new Array(3).concat(
  "fc8d59ffffbf91bfdb",
  "d7191cfdae61abd9e92c7bb6",
  "d7191cfdae61ffffbfabd9e92c7bb6",
  "d73027fc8d59fee090e0f3f891bfdb4575b4",
  "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4",
  "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4",
  "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4",
  "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695",
  "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695"
).map(Mt);
const xr = Ht(ua);
var da = new Array(3).concat(
  "fc8d59ffffbf99d594",
  "d7191cfdae61abdda42b83ba",
  "d7191cfdae61ffffbfabdda42b83ba",
  "d53e4ffc8d59fee08be6f59899d5943288bd",
  "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd",
  "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd",
  "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd",
  "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2",
  "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2"
).map(Mt);
const Mr = Ht(da);
var pa = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(Mt);
const ma = Ht(pa);
var ga = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(Mt);
const ba = Ht(ga);
var ya = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(Mt);
const wa = Ht(ya);
var va = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(Mt);
const Ea = Ht(va);
var Sa = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(Mt);
const xa = Ht(Sa);
var Ma = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(Mt);
const _a = Ht(Ma);
var ka = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(Mt);
const Ga = Ht(ka);
var Fa = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(Mt);
const ja = Ht(Fa);
function zn(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const Na = zn(Mt("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var Pa = zn(Mt("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), Aa = zn(Mt("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), Ra = zn(Mt("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function wo(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function St(e) {
  return (t) => wo(e(Math.max(0, Math.min(1, t))));
}
function un(e) {
  return (t) => wo(e(1 - Math.max(0, Math.min(1, t))));
}
const ii = {
  // Perceptually uniform sequential
  viridis: St(Na),
  plasma: St(Ra),
  inferno: St(Aa),
  magma: St(Pa),
  // Diverging — most useful for anomalies
  RdYlBu: St(xr),
  RdYlBu_r: un(xr),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: St(Sr),
  RdBu_r: un(Sr),
  BrBG: St(Er),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: un(Er),
  Spectral: St(Mr),
  Spectral_r: un(Mr),
  // Sequential multi-hue
  BuPu: St(ma),
  YlGnBu: St(Ea),
  // good for precip
  PuBuGn: St(wa),
  // good for SST
  OrRd: St(ba),
  YlOrRd: St(xa),
  Blues: St(_a),
  Greens: St(Ga),
  Greys: St(ja)
  // cloud cover, wind speed
}, yf = [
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
function Xt(e) {
  if (typeof e == "function") return e;
  if (typeof e == "string") {
    if (ii[e]) return ii[e];
    if (ei[e]) return ei[e];
    const t = [...Object.keys(ii), ...Object.keys(ei)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
function Ta(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function Ca(e, t) {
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
class fe {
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
const Ia = Math.sqrt(50), Ua = Math.sqrt(10), Da = Math.sqrt(2);
function Nn(e, t, n) {
  const i = (t - e) / Math.max(0, n), r = Math.floor(Math.log10(i)), o = i / Math.pow(10, r), s = o >= Ia ? 10 : o >= Ua ? 5 : o >= Da ? 2 : 1;
  let a, l, c;
  return r < 0 ? (c = Math.pow(10, -r) / s, a = Math.round(e * c), l = Math.round(t * c), a / c < e && ++a, l / c > t && --l, c = -c) : (c = Math.pow(10, r) * s, a = Math.round(e / c), l = Math.round(t / c), a * c < e && ++a, l * c > t && --l), l < a && 0.5 <= n && n < 2 ? Nn(e, t, n * 2) : [a, l, c];
}
function Oa(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [r, o, s] = i ? Nn(t, e, n) : Nn(e, t, n);
  if (!(o >= r)) return [];
  const a = o - r + 1, l = new Array(a);
  if (i)
    if (s < 0) for (let c = 0; c < a; ++c) l[c] = (o - c) / -s;
    else for (let c = 0; c < a; ++c) l[c] = (o - c) * s;
  else if (s < 0) for (let c = 0; c < a; ++c) l[c] = (r + c) / -s;
  else for (let c = 0; c < a; ++c) l[c] = (r + c) * s;
  return l;
}
function La(e, t, n) {
  return t = +t, e = +e, n = +n, Nn(e, t, n)[2];
}
function Ha(e, t, n) {
  let i;
  for (; ; ) {
    const r = La(e, t, n);
    if (r === i || r === 0 || !isFinite(r))
      return [e, t];
    r > 0 ? (e = Math.floor(e / r) * r, t = Math.ceil(t / r) * r) : r < 0 && (e = Math.ceil(e * r) / r, t = Math.floor(t * r) / r), i = r;
  }
}
function Ja(e) {
  return Math.max(1, Math.ceil(Math.log(Ta(e)) / Math.LN2) + 1);
}
function* Za(e) {
  for (const t of e)
    yield* t;
}
function zi(e) {
  return Array.from(Za(e));
}
function Me(e, t, n) {
  e = +e, t = +t, n = (r = arguments.length) < 2 ? (t = e, e = 0, 1) : r < 3 ? 1 : +n;
  for (var i = -1, r = Math.max(0, Math.ceil((t - e) / n)) | 0, o = new Array(r); ++i < r; )
    o[i] = e + i * n;
  return o;
}
var Ya = Array.prototype, Wa = Ya.slice;
function za(e, t) {
  return e - t;
}
function Va(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const _r = (e) => () => e;
function qa(e, t) {
  for (var n = -1, i = t.length, r; ++n < i; ) if (r = Ka(e, t[n])) return r;
  return 0;
}
function Ka(e, t) {
  for (var n = t[0], i = t[1], r = -1, o = 0, s = e.length, a = s - 1; o < s; a = o++) {
    var l = e[o], c = l[0], f = l[1], h = e[a], u = h[0], d = h[1];
    if (Ba(l, h, t)) return 0;
    f > i != d > i && n < (u - c) * (i - f) / (d - f) + c && (r = -r);
  }
  return r;
}
function Ba(e, t, n) {
  var i;
  return Qa(e, t, n) && Xa(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function Qa(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function Xa(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function $a() {
}
var ne = [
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
function tc() {
  var e = 1, t = 1, n = Ja, i = l;
  function r(c) {
    var f = n(c);
    if (Array.isArray(f))
      f = f.slice().sort(za);
    else {
      const h = Ca(c, ec);
      for (f = Oa(...Ha(h[0], h[1], f), f); f[f.length - 1] >= h[1]; ) f.pop();
      for (; f[1] < h[0]; ) f.shift();
    }
    return f.map((h) => o(c, h));
  }
  function o(c, f) {
    const h = f == null ? NaN : +f;
    if (isNaN(h)) throw new Error(`invalid value: ${f}`);
    var u = [], d = [];
    return s(c, h, function(p) {
      i(p, c, h), Va(p) > 0 ? u.push([p]) : d.push(p);
    }), d.forEach(function(p) {
      for (var g = 0, m = u.length, b; g < m; ++g)
        if (qa((b = u[g])[0], p) !== -1) {
          b.push(p);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: f,
      coordinates: u
    };
  }
  function s(c, f, h) {
    var u = new Array(), d = new Array(), p, g, m, b, v, w;
    for (p = g = -1, b = de(c[0], f), ne[b << 1].forEach(y); ++p < e - 1; )
      m = b, b = de(c[p + 1], f), ne[m | b << 1].forEach(y);
    for (ne[b << 0].forEach(y); ++g < t - 1; ) {
      for (p = -1, b = de(c[g * e + e], f), v = de(c[g * e], f), ne[b << 1 | v << 2].forEach(y); ++p < e - 1; )
        m = b, b = de(c[g * e + e + p + 1], f), w = v, v = de(c[g * e + p + 1], f), ne[m | b << 1 | v << 2 | w << 3].forEach(y);
      ne[b | v << 3].forEach(y);
    }
    for (p = -1, v = c[g * e] >= f, ne[v << 2].forEach(y); ++p < e - 1; )
      w = v, v = de(c[g * e + p + 1], f), ne[v << 2 | w << 3].forEach(y);
    ne[v << 3].forEach(y);
    function y(E) {
      var M = [E[0][0] + p, E[0][1] + g], S = [E[1][0] + p, E[1][1] + g], x = a(M), F = a(S), k, G;
      (k = d[x]) ? (G = u[F]) ? (delete d[k.end], delete u[G.start], k === G ? (k.ring.push(S), h(k.ring)) : u[k.start] = d[G.end] = { start: k.start, end: G.end, ring: k.ring.concat(G.ring) }) : (delete d[k.end], k.ring.push(S), d[k.end = F] = k) : (k = u[F]) ? (G = d[x]) ? (delete u[k.start], delete d[G.end], k === G ? (k.ring.push(S), h(k.ring)) : u[G.start] = d[k.end] = { start: G.start, end: k.end, ring: G.ring.concat(k.ring) }) : (delete u[k.start], k.ring.unshift(M), u[k.start = x] = k) : u[x] = d[F] = { start: x, end: F, ring: [M, S] };
    }
  }
  function a(c) {
    return c[0] * 2 + c[1] * (e + 1) * 4;
  }
  function l(c, f, h) {
    c.forEach(function(u) {
      var d = u[0], p = u[1], g = d | 0, m = p | 0, b = ri(f[m * e + g]);
      d > 0 && d < e && g === d && (u[0] = kr(d, ri(f[m * e + g - 1]), b, h)), p > 0 && p < t && m === p && (u[1] = kr(p, ri(f[(m - 1) * e + g]), b, h));
    });
  }
  return r.contour = o, r.size = function(c) {
    if (!arguments.length) return [e, t];
    var f = Math.floor(c[0]), h = Math.floor(c[1]);
    if (!(f >= 0 && h >= 0)) throw new Error("invalid size");
    return e = f, t = h, r;
  }, r.thresholds = function(c) {
    return arguments.length ? (n = typeof c == "function" ? c : Array.isArray(c) ? _r(Wa.call(c)) : _r(c), r) : n;
  }, r.smooth = function(c) {
    return arguments.length ? (i = c ? l : $a, r) : i === l;
  }, r;
}
function ec(e) {
  return isFinite(e) ? e : NaN;
}
function de(e, t) {
  return e == null ? !1 : +e >= t;
}
function ri(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function kr(e, t, n, i) {
  const r = i - t, o = n - t, s = isFinite(r) || isFinite(o) ? r / o : Math.sign(r) / Math.sign(o);
  return isNaN(s) ? e : e + s - 0.5;
}
function nc(e, t, n) {
  if (!Array.isArray(e[0]) && !(e[0] instanceof Float32Array) && !(e[0] instanceof Float64Array)) return e instanceof Float32Array ? e : new Float32Array(e);
  const r = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let s = 0; s < n; s++)
      r[o * n + s] = e[o][s];
  return r;
}
function ic(e, t, n, i) {
  const r = (t - 1) * i + 1, o = (n - 1) * i + 1, s = new Float32Array(r * o);
  for (let a = 0; a < r; a++) {
    const l = a / i, c = Math.min(Math.floor(l), t - 2), f = l - c;
    for (let h = 0; h < o; h++) {
      const u = h / i, d = Math.min(Math.floor(u), n - 2), p = u - d;
      s[a * o + h] = e[c * n + d] * (1 - p) * (1 - f) + e[c * n + (d + 1)] * p * (1 - f) + e[(c + 1) * n + d] * (1 - p) * f + e[(c + 1) * n + (d + 1)] * p * f;
    }
  }
  return { field: s, nlat: r, nlon: o };
}
function Vi(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let r = 0; r < t; r++) {
    const o = [], s = n.length - 1;
    for (let a = 0; a < s; a++) {
      const [l, c] = n[a], [f, h] = n[a + 1];
      o.push([0.75 * l + 0.25 * f, 0.75 * c + 0.25 * h]), o.push([0.25 * l + 0.75 * f, 0.25 * c + 0.75 * h]);
    }
    i && o.push(o[0]), n = o;
  }
  return n;
}
function rc(e, t, n) {
  if (Array.isArray(e)) return e;
  const i = n - t || 1, r = Math.max(2, e | 0);
  return Array.from({ length: r - 1 }, (o, s) => t + (s + 1) / r * i);
}
function Pn(e, t, n, {
  levels: i = 12,
  vmin: r = null,
  vmax: o = null,
  smoothFactor: s = 4,
  chaikin: a = 2
} = {}) {
  const l = e.length, c = t.length, f = nc(n, c, l);
  let h = r, u = o;
  if (h == null || u == null) {
    h = 1 / 0, u = -1 / 0;
    for (let j = 0; j < f.length; j++) {
      const N = f[j];
      Number.isNaN(N) || (N < h && (h = N), N > u && (u = N));
    }
  }
  const d = u - h || 1, p = rc(i, h, u), g = (e[l - 1] - e[0]) / (l - 1), m = l > 3 && Math.abs(g) > 1e-9 && e[0] + 360 - e[l - 1] <= Math.abs(g) * 1.5 + 1e-6, b = h - d, v = new Uint8Array(f.length), w = new Float32Array(f.length);
  for (let j = 0; j < f.length; j++) {
    const N = f[j];
    Number.isNaN(N) ? (v[j] = 1, w[j] = b) : w[j] = N;
  }
  let y = w, E = l;
  const M = v;
  if (m) {
    y = new Float32Array(c * (l + 1));
    for (let j = 0; j < c; j++) {
      for (let N = 0; N < l; N++) y[j * (l + 1) + N] = w[j * l + N];
      y[j * (l + 1) + l] = w[j * l];
    }
    E = l + 1;
  }
  let S = y, x = E, F = c;
  s > 1 && ({ field: S, nlon: x, nlat: F } = ic(y, c, E, s));
  const G = tc().size([x, F]).thresholds(p)(S).map((j) => ({ value: j.value, polygons: j.coordinates.flat() })), A = G.map((j) => ({
    value: j.value,
    polygons: a > 0 ? j.polygons.map((N) => Vi(N, a)) : j.polygons
  })), C = m ? 360 : e[l - 1] - e[0], T = t[c - 1] - t[0];
  return {
    minV: h,
    maxV: u,
    range: d,
    thresholds: p,
    cyclic: m,
    rings: A,
    rawRings: G,
    nanMask: M,
    nlon: l,
    nlat: c,
    wNlon: x,
    wNlat: F,
    toLonLat: (j, N) => [
      e[0] + j / (x - 1) * C,
      t[0] + N / (F - 1) * T
    ]
  };
}
function vo(e, t, n, i) {
  const o = (l, c) => l < 0.01 || l > c - 0.01, s = [];
  let a = [e[0]];
  for (let l = 0; l < e.length - 1; l++) {
    const [c, f] = e[l], [h, u] = e[l + 1], d = o(c, t) && o(h, t) && Math.abs(c - h) < 0.01, p = o(f, n) && o(u, n) && Math.abs(f - u) < 0.01;
    if (d || p) {
      a.length > 1 && s.push(a), a = [e[l + 1]];
      continue;
    }
    a.push(e[l + 1]);
  }
  return a.length > 1 && s.push(a), s;
}
const Zt = 1024, oe = 512;
class oc {
  constructor(t, n, i, r, o) {
    const {
      cmap: s = "viridis",
      alpha: a = 0.7,
      levels: l = null,
      // null = smooth (pcolormesh), integer = banded (contourf)
      vmin: c = null,
      vmax: f = null,
      zorder: h = 0
    } = r, u = Xt(s), d = l != null && l > 1 ? ac(t, n, i, { colorFn: u, alpha: a, levels: l, vmin: c, vmax: f }) : sc(t, n, i, { colorFn: u, alpha: a, levels: null, vmin: c, vmax: f }), p = o * (1.003 + h * 2e-3);
    this.mesh = new et.Mesh(
      new et.SphereGeometry(p, 72, 36),
      new et.MeshBasicMaterial({ map: d, transparent: !0, depthWrite: !1 })
    ), this._texture = d;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function sc(e, t, n, { colorFn: i, alpha: r, levels: o, vmin: s, vmax: a }) {
  const l = e.length, c = t.length, h = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array || n[0] instanceof Float64Array) ? (S, x) => n[S * l + x] : (S, x) => n[S][x];
  let u = s, d = a;
  if (u == null || d == null) {
    u = 1 / 0, d = -1 / 0;
    for (let S = 0; S < c; S++)
      for (let x = 0; x < l; x++) {
        const F = h(S, x);
        !isNaN(F) && F < u && (u = F), !isNaN(F) && F > d && (d = F);
      }
  }
  const p = d - u || 1, g = (e[l - 1] - e[0]) / (l - 1), m = l > 3 && Math.abs(g) > 1e-9 && e[0] + 360 - e[l - 1] <= Math.abs(g) * 1.5 + 1e-6, b = e[0];
  e[l - 1], Math.min(t[0], t[c - 1]), Math.max(t[0], t[c - 1]);
  const v = document.createElement("canvas");
  v.width = Zt, v.height = oe;
  const w = v.getContext("2d"), y = w.createImageData(Zt, oe), E = y.data, M = Math.round(Math.max(0, Math.min(1, r)) * 255);
  for (let S = 0; S < oe; S++)
    for (let x = 0; x < Zt; x++) {
      const F = -180 + (x + 0.5) / Zt * 360, k = 90 - (S + 0.5) / oe * 180, G = (F - b) / g, A = (k - t[0]) / ((t[c - 1] - t[0]) / (c - 1));
      if (A < -1e-6 || A > c - 1 + 1e-6 || !m && (G < -1e-6 || G > l - 1 + 1e-6))
        continue;
      let C = G;
      m && (C = (G % l + l) % l);
      const T = Math.max(0, Math.floor(C)), _ = Math.min(T + 1, l - 1), j = Math.max(0, Math.floor(A)), N = Math.min(j + 1, c - 1), R = C - T, I = A - j, O = h(j, T), L = h(j, _), Q = h(N, T), it = h(N, _), X = (S * Zt + x) * 4;
      if (isNaN(O) || isNaN(L) || isNaN(Q) || isNaN(it)) {
        E[X + 3] = 0;
        continue;
      }
      let st = (O * (1 - R) * (1 - I) + L * R * (1 - I) + Q * (1 - R) * I + it * R * I - u) / p;
      const [pt, Ct, at] = i(Math.max(0, Math.min(1, st)));
      E[X] = pt, E[X + 1] = Ct, E[X + 2] = at, E[X + 3] = M;
    }
  return w.putImageData(y, 0, 0), new et.CanvasTexture(v);
}
function ac(e, t, n, { colorFn: i, alpha: r, levels: o, vmin: s, vmax: a }) {
  const l = e.length, c = t.length, f = Pn(e, t, n, { levels: o, vmin: s, vmax: a }), { rings: h, thresholds: u, nanMask: d, cyclic: p, toLonLat: g } = f, m = u.length + 1, b = Math.max(t[0], t[c - 1]), v = Math.min(t[0], t[c - 1]), w = (S, x) => [
    (S + 180) / 360 * Zt,
    (90 - x) / 180 * oe
  ], y = document.createElement("canvas");
  y.width = Zt, y.height = oe;
  const E = y.getContext("2d");
  if (E.globalAlpha = Math.max(0, Math.min(1, r)), E.fillStyle = Gr(i(0)), p)
    E.fillRect(0, 0, Zt, oe);
  else {
    const [S, x] = w(e[0], b), [F, k] = w(e[l - 1], v);
    E.fillRect(S, x, F - S, k - x);
  }
  const M = (S) => {
    E.beginPath();
    for (const x of S) {
      for (let F = 0; F < x.length; F++) {
        const [k, G] = g(x[F][0], x[F][1]), [A, C] = w(k, G);
        F === 0 ? E.moveTo(A, C) : E.lineTo(A, C);
      }
      E.closePath();
    }
  };
  h.forEach((S, x) => {
    E.fillStyle = Gr(i((x + 1) / m));
    for (const F of [-Zt, 0, Zt])
      E.save(), E.translate(F, 0), M(S.polygons), E.fill("evenodd"), E.restore();
  }), E.globalAlpha = 1, E.globalCompositeOperation = "destination-out", E.beginPath();
  for (let S = 0; S < c - 1; S++)
    for (let x = 0; x < l - 1; x++) {
      if (!d[S * l + x]) continue;
      const [F, k] = w(e[x], Math.max(t[S], t[S + 1])), [G, A] = w(e[x + 1], Math.min(t[S], t[S + 1]));
      E.rect(F, k, G - F, A - k);
    }
  return E.fill(), E.globalCompositeOperation = "source-over", p && E.drawImage(y, 0, 0, 1, oe, Zt - 1, 0, 1, oe), new et.CanvasTexture(y);
}
function Gr([e, t, n]) {
  return `rgb(${e},${t},${n})`;
}
class cc {
  constructor(t, n, i, r, o) {
    const {
      levels: s = 8,
      cmap: a = null,
      color: l = "#ffffff",
      alpha: c = 0.9,
      vmin: f = null,
      vmax: h = null,
      zorder: u = 1,
      smoothFactor: d = 4,
      // bilinear upsample before contouring (1 = off)
      chaikin: p = 2,
      // corner-cutting iterations on output rings (0 = off)
      linewidth: g = 1
      // px; > 1 renders as screen-space fat lines
    } = r, m = o * (1.006 + u * 1e-3), b = Pn(t, n, i, {
      levels: s,
      vmin: f,
      vmax: h,
      smoothFactor: d,
      chaikin: p
    }), { minV: v, range: w, rawRings: y, cyclic: E, toLonLat: M } = b, S = a ? Xt(a) : null, x = [], F = [];
    for (const k of y) {
      const G = (k.value - v) / w, [A, C, T] = S ? S(Math.max(0, Math.min(1, G))) : lc(l), _ = A / 255, j = C / 255, N = T / 255;
      for (const R of k.polygons)
        for (const I of vo(R, b.wNlon, b.wNlat)) {
          const O = p > 0 ? Vi(I, p) : I;
          for (let L = 0; L < O.length - 1; L++) {
            const [Q, it] = M(O[L][0], O[L][1]), [X, B] = M(O[L + 1][0], O[L + 1][1]);
            !E && Math.abs(X - Q) > 180 || (x.push(...Fr(it, Q, m), ...Fr(B, X, m)), F.push(_, j, N, _, j, N));
          }
        }
    }
    if (g > 1) {
      const k = new Ji().setPositions(x);
      k.setColors(F);
      const G = new Zi({
        vertexColors: !0,
        transparent: c < 1,
        opacity: c,
        linewidth: g,
        dashed: !1
      });
      G.resolution.set(
        typeof window < "u" && window.innerWidth || 800,
        typeof window < "u" && window.innerHeight || 600
      ), this.mesh = new po(k, G), this.mesh.computeLineDistances(), this._geo = k, this._mat = G;
    } else {
      const k = new et.BufferGeometry();
      k.setAttribute("position", new et.Float32BufferAttribute(x, 3)), k.setAttribute("color", new et.Float32BufferAttribute(F, 3)), this.mesh = new et.LineSegments(
        k,
        new et.LineBasicMaterial({ vertexColors: !0, transparent: c < 1, opacity: c })
      ), this._geo = k, this._mat = this.mesh.material;
    }
  }
  dispose() {
    this._geo.dispose(), this._mat.dispose();
  }
}
function lc(e) {
  const t = new et.Color(e);
  return [Math.round(t.r * 255), Math.round(t.g * 255), Math.round(t.b * 255)];
}
function Fr(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), r = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(r),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(r)
  ];
}
const wf = {
  COASTLINE: "coastlines",
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers",
  LAKES: "lakes",
  STATES: "states",
  CITIES: "cities"
}, ct = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", mi = {
  coastlines: `${ct}/ne_110m_coastline.geojson`,
  borders: `${ct}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${ct}/ne_110m_rivers_lake_centerlines.geojson`,
  lakes: `${ct}/ne_110m_lakes.geojson`,
  land: `${ct}/ne_110m_land.geojson`,
  ocean: `${ct}/ne_110m_ocean.geojson`,
  states: `${ct}/ne_110m_admin_1_states_provinces_lines.geojson`,
  cities: "https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_populated_places.geojson"
}, fc = /* @__PURE__ */ new Set(["land", "ocean", "lakes"]), hc = {
  land: "#3b3b32",
  ocean: "#1a2a45",
  lakes: "#22406b"
}, uc = {
  coastlines: `${ct}/ne_50m_coastline.geojson`,
  borders: `${ct}/ne_50m_admin_0_boundary_lines_land.geojson`,
  rivers: `${ct}/ne_50m_rivers_lake_centerlines.geojson`,
  lakes: `${ct}/ne_50m_lakes.geojson`,
  land: `${ct}/ne_50m_land.geojson`,
  ocean: `${ct}/ne_50m_ocean.geojson`,
  states: `${ct}/ne_50m_admin_1_states_provinces_lines.geojson`,
  cities: `${ct}/ne_50m_populated_places.geojson`
}, dc = {
  coastlines: `${ct}/ne_10m_coastline.geojson`,
  borders: `${ct}/ne_10m_admin_0_boundary_lines_land.geojson`,
  rivers: `${ct}/ne_10m_rivers_lake_centerlines.geojson`,
  lakes: `${ct}/ne_10m_lakes.geojson`,
  land: `${ct}/ne_10m_land.geojson`,
  ocean: `${ct}/ne_10m_ocean.geojson`,
  states: `${ct}/ne_10m_admin_1_states_provinces_lines.geojson`,
  cities: `${ct}/ne_10m_populated_places.geojson`
};
function pc(e, t = "110m") {
  return (t === "10m" ? dc : t === "50m" ? uc : mi)[e] ?? mi[e] ?? null;
}
const Kt = 100, mc = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !0,
  autoRotateSpeed: 0.5
};
var _t, Gt, yt, Ft, re, $e, tn, ge, Pt, he, gi, bi;
class vf {
  constructor(t, n = {}) {
    Jt(this, he);
    Jt(this, _t);
    Jt(this, Gt);
    Jt(this, yt);
    Jt(this, Ft);
    Jt(this, re, []);
    // { id, type, layer }
    Jt(this, $e, []);
    Jt(this, tn, null);
    Jt(this, ge, []);
    Jt(this, Pt, null);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    window.getComputedStyle && getComputedStyle(i).position === "static" && (i.style.position = "relative"), zt(this, Pt, document.createElement("div")), Object.assign(P(this, Pt).style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      overflow: "hidden",
      zIndex: "2"
    }), i.appendChild(P(this, Pt));
    const r = { ...mc, ...n };
    zt(this, yt, new et.WebGLRenderer({ antialias: !0 })), P(this, yt).setPixelRatio(window.devicePixelRatio), P(this, yt).setSize(i.clientWidth, i.clientHeight), i.appendChild(P(this, yt).domElement), zt(this, _t, new et.Scene()), P(this, _t).background = new et.Color(r.background), zt(this, Gt, new et.PerspectiveCamera(50, i.clientWidth / i.clientHeight, 0.1, 5e4)), P(this, Gt).position.z = Kt * 2.5, P(this, _t).add(new et.AmbientLight(16777215, 0.85));
    const o = new et.DirectionalLight(16777215, 0.6);
    o.position.set(300, 200, 300), P(this, _t).add(o);
    let s = r.globeTexture, a = r.bumpTexture;
    r.earthSurface === "satellite" ? (s = "https://unpkg.com/three-globe/example/img/earth-night.jpg", a = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "shaded_relief" || r.earthSurface === "stock" ? (s = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", a = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "outline" || r.earthSurface === "none" ? (s = "#0f172a", a = "none") : r.earthSurface && (r.earthSurface.startsWith("http") || r.earthSurface.startsWith("/") || r.earthSurface.startsWith(".")) && (s = r.earthSurface);
    const l = new et.TextureLoader(), c = new et.SphereGeometry(Kt, 72, 36), f = {
      specular: new et.Color(2236962),
      shininess: 8
    };
    s && s.startsWith("#") ? f.color = new et.Color(s) : s && s !== "none" ? (f.map = l.load(s), a && a !== "none" && (f.bumpMap = l.load(a), f.bumpScale = 0.5)) : f.color = new et.Color("#0b0f19");
    const h = new et.MeshPhongMaterial(f);
    P(this, _t).add(new et.Mesh(c, h)), zt(this, Ft, new Ns(P(this, Gt), P(this, yt).domElement)), P(this, Ft).autoRotate = r.autoRotate, P(this, Ft).autoRotateSpeed = r.autoRotateSpeed, P(this, Ft).enableDamping = !0, P(this, Ft).dampingFactor = 0.05, P(this, Ft).minDistance = Kt * 1.15, P(this, Ft).maxDistance = Kt * 6, new ResizeObserver(() => {
      var g;
      const d = i.clientWidth, p = i.clientHeight;
      P(this, Gt).aspect = d / p, P(this, Gt).updateProjectionMatrix(), P(this, yt).setSize(d, p);
      for (const m of P(this, $e))
        (g = m.material) != null && g.isLineMaterial && m.material.resolution.set(P(this, yt).domElement.width, P(this, yt).domElement.height);
    }).observe(i), Ue(this, he, gi).call(this);
  }
  // ── Camera ──────────────────────────────────────────────────────────────────
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    const r = (90 - t) * (Math.PI / 180), o = (n + 180) * (Math.PI / 180), s = Kt * i;
    return P(this, Gt).position.set(
      -s * Math.sin(r) * Math.cos(o),
      s * Math.cos(r),
      s * Math.sin(r) * Math.sin(o)
    ), P(this, Gt).lookAt(0, 0, 0), P(this, Ft).update(), this;
  }
  setAutoRotate(t) {
    return P(this, Ft).autoRotate = t, this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  /**
   * Smooth gradient field — equivalent to ax.pcolormesh() in cartopy.
   * lons: 1D array  [-180 … 180]
   * lats: 1D array  [90 … -90] or [-90 … 90]
   * field: 2D array field[j][i] or flat TypedArray (row-major, lat-major)
   */
  pcolormesh(t, n, i, r = {}) {
    return Ue(this, he, bi).call(this, "pcolormesh", t, n, i, { ...r, levels: null });
  }
  /**
   * Discrete banded contour fill — equivalent to ax.contourf() in cartopy.
   * Same signature as pcolormesh; options.levels controls number of bands (default 12).
   */
  contourf(t, n, i, r = {}) {
    const o = r.levels ?? 12;
    return Ue(this, he, bi).call(this, "contourf", t, n, i, { ...r, levels: o });
  }
  /**
   * Contour isolines — equivalent to ax.contour() in cartopy.
   * options.levels: number of levels or explicit threshold array (default 8)
   * options.cmap:   colormap for level colors (overrides options.color)
   * options.color:  single color for all lines (default '#ffffff')
   */
  contour(t, n, i, r = {}) {
    const o = new cc(t, n, i, r, Kt);
    P(this, _t).add(o.mesh);
    const s = `contour_${Date.now()}`;
    return P(this, re).push({ id: s, type: "contour", layer: o }), s;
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
      linewidth: r = 0.6,
      opacity: o = 0.7,
      altitude: s = 5e-3,
      url: a = null
    } = n, l = a ?? mi[t];
    return l ? (fetch(l).then((c) => c.json()).then((c) => {
      if (c.features && c.features.length > 0 && c.features[0].geometry && c.features[0].geometry.type === "Point") {
        c.features.forEach((u) => {
          const d = u.properties.NAME || u.properties.name || u.properties.NAMEASCII;
          if (!d) return;
          const [p, g] = u.geometry.coordinates, m = yi(g, p, Kt * (1 + s)), b = new et.Vector3(...m), v = document.createElement("div");
          v.textContent = d, Object.assign(v.style, {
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
          }), P(this, Pt).appendChild(v), P(this, ge).push({ pos3d: b, el: v, name: d });
        });
        return;
      }
      const f = gc(c, Kt * (1 + s));
      let h;
      if (r > 1) {
        const u = new Ji().setPositions(f), d = new Zi({
          color: new et.Color(i),
          transparent: o < 1,
          opacity: o,
          linewidth: r,
          // pixels (worldUnits: false)
          dashed: !1
        });
        d.resolution.set(P(this, yt).domElement.width, P(this, yt).domElement.height), h = new po(u, d), h.computeLineDistances();
      } else {
        const u = new et.BufferGeometry();
        u.setAttribute("position", new et.Float32BufferAttribute(f, 3));
        const d = new et.LineBasicMaterial({
          color: i,
          opacity: o,
          transparent: o < 1,
          depthWrite: !1
        });
        h = new et.LineSegments(u, d);
      }
      h.renderOrder = 10, h.frustumCulled = !1, P(this, _t).add(h), P(this, $e).push(h);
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
      interval: r = 600,
      loop: o = !0,
      layerOptions: s = {},
      onFrame: a = null
    } = n;
    let l, c, f;
    !Array.isArray(t) && t.frames ? (c = t.lons, f = t.lats, l = t.frames) : l = t;
    let h = 0, u = !1, d = null;
    const p = (y) => {
      const E = l[y], M = c ?? E.lons, S = f ?? E.lats;
      this.clear(i), this[i](M, S, E.field, s), a == null || a(y, E);
    }, g = () => {
      p(h), h = (h + 1) % l.length, !o && h === 0 && b();
    }, m = () => {
      u || (u = !0, g(), d = setInterval(g, r));
    }, b = () => {
      u = !1, clearInterval(d);
    }, v = () => {
      b(), h = 0, this.clear(i);
    }, w = (y) => {
      h = Math.max(0, Math.min(l.length - 1, y)), p(h);
    };
    return m(), { play: m, pause: b, stop: v, seek: w, get frame() {
      return h;
    } };
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  /** Remove all layers of a given type ('pcolormesh', 'contourf', 'contour') or by id. */
  clear(t) {
    return zt(this, re, P(this, re).filter(({ id: n, type: i, layer: r }) => n === t || i === t ? (P(this, _t).remove(r.mesh), r.dispose(), !1) : !0)), this;
  }
  clearAll() {
    for (const { layer: t } of P(this, re))
      P(this, _t).remove(t.mesh), t.dispose();
    return zt(this, re, []), P(this, Pt) && P(this, Pt).replaceChildren(), zt(this, ge, []), this;
  }
  dispose() {
    cancelAnimationFrame(P(this, tn)), this.clearAll(), P(this, yt).dispose(), P(this, Pt) && P(this, Pt).parentNode && P(this, Pt).parentNode.removeChild(P(this, Pt));
  }
  // Expose for advanced Three.js usage
  get scene() {
    return P(this, _t);
  }
  get camera() {
    return P(this, Gt);
  }
  get controls() {
    return P(this, Ft);
  }
  get globeRadius() {
    return Kt;
  }
}
_t = new WeakMap(), Gt = new WeakMap(), yt = new WeakMap(), Ft = new WeakMap(), re = new WeakMap(), $e = new WeakMap(), tn = new WeakMap(), ge = new WeakMap(), Pt = new WeakMap(), he = new WeakSet(), gi = function() {
  if (zt(this, tn, requestAnimationFrame(() => Ue(this, he, gi).call(this))), P(this, Ft).update(), P(this, ge).length > 0) {
    const t = P(this, yt).domElement.clientWidth, n = P(this, yt).domElement.clientHeight;
    P(this, ge).forEach((i) => {
      if (i.pos3d.dot(P(this, Gt).position) > 0) {
        const o = i.pos3d.clone().project(P(this, Gt)), s = (o.x * 0.5 + 0.5) * t, a = (-o.y * 0.5 + 0.5) * n;
        i.el.style.left = `${s}px`, i.el.style.top = `${a}px`, i.el.style.display = "block";
      } else
        i.el.style.display = "none";
    });
  }
  P(this, yt).render(P(this, _t), P(this, Gt));
}, bi = function(t, n, i, r, o) {
  const s = new oc(n, i, r, o, Kt);
  P(this, _t).add(s.mesh);
  const a = `${t}_${Date.now()}`;
  return P(this, re).push({ id: a, type: t, layer: s }), a;
};
function yi(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), r = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(r),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(r)
  ];
}
function gc(e, t) {
  const n = [], i = (o) => {
    for (let s = 0; s < o.length - 1; s++) {
      const [a, l] = o[s], [c, f] = o[s + 1];
      n.push(...yi(l, a, t)), n.push(...yi(f, c, t));
    }
  }, r = (o) => {
    o && (o.type === "Polygon" ? o.coordinates.forEach(i) : o.type === "MultiPolygon" ? o.coordinates.forEach((s) => s.forEach(i)) : o.type === "LineString" ? i(o.coordinates) : o.type === "MultiLineString" && o.coordinates.forEach(i));
  };
  return e.type === "FeatureCollection" ? e.features.forEach((o) => r(o.geometry)) : e.type === "Feature" ? r(e.geometry) : r(e), n;
}
var W = 1e-6, Eo = 1e-12, q = Math.PI, lt = q / 2, jr = q / 4, Rt = q * 2, ut = 180 / q, nt = q / 180, $ = Math.abs, Re = Math.atan, Ot = Math.atan2, H = Math.cos, dn = Math.ceil, So = Math.exp, An = Math.log, oi = Math.pow, U = Math.sin, Dt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, vt = Math.sqrt, qi = Math.tan;
function xo(e) {
  return e > 1 ? 0 : e < -1 ? q : Math.acos(e);
}
function Tt(e) {
  return e > 1 ? lt : e < -1 ? -lt : Math.asin(e);
}
function Nr(e) {
  return (e = U(e / 2)) * e;
}
function dt() {
}
function Rn(e, t) {
  e && Ar.hasOwnProperty(e.type) && Ar[e.type](e, t);
}
var Pr = {
  Feature: function(e, t) {
    Rn(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, r = n.length; ++i < r; ) Rn(n[i].geometry, t);
  }
}, Ar = {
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
    wi(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) wi(n[i], t, 0);
  },
  Polygon: function(e, t) {
    Rr(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) Rr(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, r = n.length; ++i < r; ) Rn(n[i], t);
  }
};
function wi(e, t, n) {
  var i = -1, r = e.length - n, o;
  for (t.lineStart(); ++i < r; ) o = e[i], t.point(o[0], o[1], o[2]);
  t.lineEnd();
}
function Rr(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) wi(e[n], t, 1);
  t.polygonEnd();
}
function le(e, t) {
  e && Pr.hasOwnProperty(e.type) ? Pr[e.type](e, t) : Rn(e, t);
}
function vi(e) {
  return [Ot(e[1], e[0]), Tt(e[2])];
}
function je(e) {
  var t = e[0], n = e[1], i = H(n);
  return [i * H(t), i * U(t), U(n)];
}
function pn(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Tn(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function si(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function mn(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function Ei(e) {
  var t = vt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function Si(e, t) {
  function n(i, r) {
    return i = e(i, r), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, r) {
    return i = t.invert(i, r), i && e.invert(i[0], i[1]);
  }), n;
}
function xi(e, t) {
  return $(e) > q && (e -= Math.round(e / Rt) * Rt), [e, t];
}
xi.invert = xi;
function Mo(e, t, n) {
  return (e %= Rt) ? t || n ? Si(Cr(e), Ir(t, n)) : Cr(e) : t || n ? Ir(t, n) : xi;
}
function Tr(e) {
  return function(t, n) {
    return t += e, $(t) > q && (t -= Math.round(t / Rt) * Rt), [t, n];
  };
}
function Cr(e) {
  var t = Tr(e);
  return t.invert = Tr(-e), t;
}
function Ir(e, t) {
  var n = H(e), i = U(e), r = H(t), o = U(t);
  function s(a, l) {
    var c = H(l), f = H(a) * c, h = U(a) * c, u = U(l), d = u * n + f * i;
    return [
      Ot(h * r - d * o, f * n - u * i),
      Tt(d * r + h * o)
    ];
  }
  return s.invert = function(a, l) {
    var c = H(l), f = H(a) * c, h = U(a) * c, u = U(l), d = u * r - h * o;
    return [
      Ot(h * r + u * o, f * n + d * i),
      Tt(d * n - f * i)
    ];
  }, s;
}
function bc(e) {
  e = Mo(e[0] * nt, e[1] * nt, e.length > 2 ? e[2] * nt : 0);
  function t(n) {
    return n = e(n[0] * nt, n[1] * nt), n[0] *= ut, n[1] *= ut, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * nt, n[1] * nt), n[0] *= ut, n[1] *= ut, n;
  }, t;
}
function yc(e, t, n, i, r, o) {
  if (n) {
    var s = H(t), a = U(t), l = i * n;
    r == null ? (r = t + i * Rt, o = t - l / 2) : (r = Ur(s, r), o = Ur(s, o), (i > 0 ? r < o : r > o) && (r += i * Rt));
    for (var c, f = r; i > 0 ? f > o : f < o; f -= l)
      c = vi([s, -a * H(f), -a * U(f)]), e.point(c[0], c[1]);
  }
}
function Ur(e, t) {
  t = je(t), t[0] -= e, Ei(t);
  var n = xo(-t[1]);
  return ((-t[2] < 0 ? -n : n) + Rt - W) % Rt;
}
function _o() {
  var e = [], t;
  return {
    point: function(n, i, r) {
      t.push([n, i, r]);
    },
    lineStart: function() {
      e.push(t = []);
    },
    lineEnd: dt,
    rejoin: function() {
      e.length > 1 && e.push(e.pop().concat(e.shift()));
    },
    result: function() {
      var n = e;
      return e = [], t = null, n;
    }
  };
}
function Mn(e, t) {
  return $(e[0] - t[0]) < W && $(e[1] - t[1]) < W;
}
function gn(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function ko(e, t, n, i, r) {
  var o = [], s = [], a, l;
  if (e.forEach(function(p) {
    if (!((g = p.length - 1) <= 0)) {
      var g, m = p[0], b = p[g], v;
      if (Mn(m, b)) {
        if (!m[2] && !b[2]) {
          for (r.lineStart(), a = 0; a < g; ++a) r.point((m = p[a])[0], m[1]);
          r.lineEnd();
          return;
        }
        b[0] += 2 * W;
      }
      o.push(v = new gn(m, p, null, !0)), s.push(v.o = new gn(m, null, v, !1)), o.push(v = new gn(b, p, null, !1)), s.push(v.o = new gn(b, null, v, !0));
    }
  }), !!o.length) {
    for (s.sort(t), Dr(o), Dr(s), a = 0, l = s.length; a < l; ++a)
      s[a].e = n = !n;
    for (var c = o[0], f, h; ; ) {
      for (var u = c, d = !0; u.v; ) if ((u = u.n) === c) return;
      f = u.z, r.lineStart();
      do {
        if (u.v = u.o.v = !0, u.e) {
          if (d)
            for (a = 0, l = f.length; a < l; ++a) r.point((h = f[a])[0], h[1]);
          else
            i(u.x, u.n.x, 1, r);
          u = u.n;
        } else {
          if (d)
            for (f = u.p.z, a = f.length - 1; a >= 0; --a) r.point((h = f[a])[0], h[1]);
          else
            i(u.x, u.p.x, -1, r);
          u = u.p;
        }
        u = u.o, f = u.z, d = !d;
      } while (!u.v);
      r.lineEnd();
    }
  }
}
function Dr(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], r; ++n < t; )
      i.n = r = e[n], r.p = i, i = r;
    i.n = r = e[0], r.p = i;
  }
}
function ai(e) {
  return $(e[0]) <= q ? e[0] : Dt(e[0]) * (($(e[0]) + q) % Rt - q);
}
function wc(e, t) {
  var n = ai(t), i = t[1], r = U(i), o = [U(n), -H(n), 0], s = 0, a = 0, l = new fe();
  r === 1 ? i = lt + W : r === -1 && (i = -lt - W);
  for (var c = 0, f = e.length; c < f; ++c)
    if (u = (h = e[c]).length)
      for (var h, u, d = h[u - 1], p = ai(d), g = d[1] / 2 + jr, m = U(g), b = H(g), v = 0; v < u; ++v, p = y, m = M, b = S, d = w) {
        var w = h[v], y = ai(w), E = w[1] / 2 + jr, M = U(E), S = H(E), x = y - p, F = x >= 0 ? 1 : -1, k = F * x, G = k > q, A = m * M;
        if (l.add(Ot(A * F * U(k), b * S + A * H(k))), s += G ? x + F * Rt : x, G ^ p >= n ^ y >= n) {
          var C = Tn(je(d), je(w));
          Ei(C);
          var T = Tn(o, C);
          Ei(T);
          var _ = (G ^ x >= 0 ? -1 : 1) * Tt(T[2]);
          (i > _ || i === _ && (C[0] || C[1])) && (a += G ^ x >= 0 ? 1 : -1);
        }
      }
  return (s < -W || s < W && l < -Eo) ^ a & 1;
}
function Go(e, t, n, i) {
  return function(r) {
    var o = t(r), s = _o(), a = t(s), l = !1, c, f, h, u = {
      point: d,
      lineStart: g,
      lineEnd: m,
      polygonStart: function() {
        u.point = b, u.lineStart = v, u.lineEnd = w, f = [], c = [];
      },
      polygonEnd: function() {
        u.point = d, u.lineStart = g, u.lineEnd = m, f = zi(f);
        var y = wc(c, i);
        f.length ? (l || (r.polygonStart(), l = !0), ko(f, Ec, y, n, r)) : y && (l || (r.polygonStart(), l = !0), r.lineStart(), n(null, null, 1, r), r.lineEnd()), l && (r.polygonEnd(), l = !1), f = c = null;
      },
      sphere: function() {
        r.polygonStart(), r.lineStart(), n(null, null, 1, r), r.lineEnd(), r.polygonEnd();
      }
    };
    function d(y, E) {
      e(y, E) && r.point(y, E);
    }
    function p(y, E) {
      o.point(y, E);
    }
    function g() {
      u.point = p, o.lineStart();
    }
    function m() {
      u.point = d, o.lineEnd();
    }
    function b(y, E) {
      h.push([y, E]), a.point(y, E);
    }
    function v() {
      a.lineStart(), h = [];
    }
    function w() {
      b(h[0][0], h[0][1]), a.lineEnd();
      var y = a.clean(), E = s.result(), M, S = E.length, x, F, k;
      if (h.pop(), c.push(h), h = null, !!S) {
        if (y & 1) {
          if (F = E[0], (x = F.length - 1) > 0) {
            for (l || (r.polygonStart(), l = !0), r.lineStart(), M = 0; M < x; ++M) r.point((k = F[M])[0], k[1]);
            r.lineEnd();
          }
          return;
        }
        S > 1 && y & 2 && E.push(E.pop().concat(E.shift())), f.push(E.filter(vc));
      }
    }
    return u;
  };
}
function vc(e) {
  return e.length > 1;
}
function Ec(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - lt - W : lt - e[1]) - ((t = t.x)[0] < 0 ? t[1] - lt - W : lt - t[1]);
}
const Or = Go(
  function() {
    return !0;
  },
  Sc,
  Mc,
  [-q, -lt]
);
function Sc(e) {
  var t = NaN, n = NaN, i = NaN, r;
  return {
    lineStart: function() {
      e.lineStart(), r = 1;
    },
    point: function(o, s) {
      var a = o > 0 ? q : -q, l = $(o - t);
      $(l - q) < W ? (e.point(t, n = (n + s) / 2 > 0 ? lt : -lt), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), e.point(o, n), r = 0) : i !== a && l >= q && ($(t - i) < W && (t -= i * W), $(o - a) < W && (o -= a * W), n = xc(t, n, o, s), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), r = 0), e.point(t = o, n = s), i = a;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - r;
    }
  };
}
function xc(e, t, n, i) {
  var r, o, s = U(e - n);
  return $(s) > W ? Re((U(t) * (o = H(i)) * U(n) - U(i) * (r = H(t)) * U(e)) / (r * o * s)) : (t + i) / 2;
}
function Mc(e, t, n, i) {
  var r;
  if (e == null)
    r = n * lt, i.point(-q, r), i.point(0, r), i.point(q, r), i.point(q, 0), i.point(q, -r), i.point(0, -r), i.point(-q, -r), i.point(-q, 0), i.point(-q, r);
  else if ($(e[0] - t[0]) > W) {
    var o = e[0] < t[0] ? q : -q;
    r = n * o / 2, i.point(-o, r), i.point(0, r), i.point(o, r);
  } else
    i.point(t[0], t[1]);
}
function _c(e) {
  var t = H(e), n = 2 * nt, i = t > 0, r = $(t) > W;
  function o(f, h, u, d) {
    yc(d, e, n, u, f, h);
  }
  function s(f, h) {
    return H(f) * H(h) > t;
  }
  function a(f) {
    var h, u, d, p, g;
    return {
      lineStart: function() {
        p = d = !1, g = 1;
      },
      point: function(m, b) {
        var v = [m, b], w, y = s(m, b), E = i ? y ? 0 : c(m, b) : y ? c(m + (m < 0 ? q : -q), b) : 0;
        if (!h && (p = d = y) && f.lineStart(), y !== d && (w = l(h, v), (!w || Mn(h, w) || Mn(v, w)) && (v[2] = 1)), y !== d)
          g = 0, y ? (f.lineStart(), w = l(v, h), f.point(w[0], w[1])) : (w = l(h, v), f.point(w[0], w[1], 2), f.lineEnd()), h = w;
        else if (r && h && i ^ y) {
          var M;
          !(E & u) && (M = l(v, h, !0)) && (g = 0, i ? (f.lineStart(), f.point(M[0][0], M[0][1]), f.point(M[1][0], M[1][1]), f.lineEnd()) : (f.point(M[1][0], M[1][1]), f.lineEnd(), f.lineStart(), f.point(M[0][0], M[0][1], 3)));
        }
        y && (!h || !Mn(h, v)) && f.point(v[0], v[1]), h = v, d = y, u = E;
      },
      lineEnd: function() {
        d && f.lineEnd(), h = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return g | (p && d) << 1;
      }
    };
  }
  function l(f, h, u) {
    var d = je(f), p = je(h), g = [1, 0, 0], m = Tn(d, p), b = pn(m, m), v = m[0], w = b - v * v;
    if (!w) return !u && f;
    var y = t * b / w, E = -t * v / w, M = Tn(g, m), S = mn(g, y), x = mn(m, E);
    si(S, x);
    var F = M, k = pn(S, F), G = pn(F, F), A = k * k - G * (pn(S, S) - 1);
    if (!(A < 0)) {
      var C = vt(A), T = mn(F, (-k - C) / G);
      if (si(T, S), T = vi(T), !u) return T;
      var _ = f[0], j = h[0], N = f[1], R = h[1], I;
      j < _ && (I = _, _ = j, j = I);
      var O = j - _, L = $(O - q) < W, Q = L || O < W;
      if (!L && R < N && (I = N, N = R, R = I), Q ? L ? N + R > 0 ^ T[1] < ($(T[0] - _) < W ? N : R) : N <= T[1] && T[1] <= R : O > q ^ (_ <= T[0] && T[0] <= j)) {
        var it = mn(F, (-k + C) / G);
        return si(it, S), [T, vi(it)];
      }
    }
  }
  function c(f, h) {
    var u = i ? e : q - e, d = 0;
    return f < -u ? d |= 1 : f > u && (d |= 2), h < -u ? d |= 4 : h > u && (d |= 8), d;
  }
  return Go(s, a, o, i ? [0, -e] : [-q, e - q]);
}
function kc(e, t, n, i, r, o) {
  var s = e[0], a = e[1], l = t[0], c = t[1], f = 0, h = 1, u = l - s, d = c - a, p;
  if (p = n - s, !(!u && p > 0)) {
    if (p /= u, u < 0) {
      if (p < f) return;
      p < h && (h = p);
    } else if (u > 0) {
      if (p > h) return;
      p > f && (f = p);
    }
    if (p = r - s, !(!u && p < 0)) {
      if (p /= u, u < 0) {
        if (p > h) return;
        p > f && (f = p);
      } else if (u > 0) {
        if (p < f) return;
        p < h && (h = p);
      }
      if (p = i - a, !(!d && p > 0)) {
        if (p /= d, d < 0) {
          if (p < f) return;
          p < h && (h = p);
        } else if (d > 0) {
          if (p > h) return;
          p > f && (f = p);
        }
        if (p = o - a, !(!d && p < 0)) {
          if (p /= d, d < 0) {
            if (p > h) return;
            p > f && (f = p);
          } else if (d > 0) {
            if (p < f) return;
            p < h && (h = p);
          }
          return f > 0 && (e[0] = s + f * u, e[1] = a + f * d), h < 1 && (t[0] = s + h * u, t[1] = a + h * d), !0;
        }
      }
    }
  }
}
var De = 1e9, bn = -De;
function Gc(e, t, n, i) {
  function r(c, f) {
    return e <= c && c <= n && t <= f && f <= i;
  }
  function o(c, f, h, u) {
    var d = 0, p = 0;
    if (c == null || (d = s(c, h)) !== (p = s(f, h)) || l(c, f) < 0 ^ h > 0)
      do
        u.point(d === 0 || d === 3 ? e : n, d > 1 ? i : t);
      while ((d = (d + h + 4) % 4) !== p);
    else
      u.point(f[0], f[1]);
  }
  function s(c, f) {
    return $(c[0] - e) < W ? f > 0 ? 0 : 3 : $(c[0] - n) < W ? f > 0 ? 2 : 1 : $(c[1] - t) < W ? f > 0 ? 1 : 0 : f > 0 ? 3 : 2;
  }
  function a(c, f) {
    return l(c.x, f.x);
  }
  function l(c, f) {
    var h = s(c, 1), u = s(f, 1);
    return h !== u ? h - u : h === 0 ? f[1] - c[1] : h === 1 ? c[0] - f[0] : h === 2 ? c[1] - f[1] : f[0] - c[0];
  }
  return function(c) {
    var f = c, h = _o(), u, d, p, g, m, b, v, w, y, E, M, S = {
      point: x,
      lineStart: A,
      lineEnd: C,
      polygonStart: k,
      polygonEnd: G
    };
    function x(_, j) {
      r(_, j) && f.point(_, j);
    }
    function F() {
      for (var _ = 0, j = 0, N = d.length; j < N; ++j)
        for (var R = d[j], I = 1, O = R.length, L = R[0], Q, it, X = L[0], B = L[1]; I < O; ++I)
          Q = X, it = B, L = R[I], X = L[0], B = L[1], it <= i ? B > i && (X - Q) * (i - it) > (B - it) * (e - Q) && ++_ : B <= i && (X - Q) * (i - it) < (B - it) * (e - Q) && --_;
      return _;
    }
    function k() {
      f = h, u = [], d = [], M = !0;
    }
    function G() {
      var _ = F(), j = M && _, N = (u = zi(u)).length;
      (j || N) && (c.polygonStart(), j && (c.lineStart(), o(null, null, 1, c), c.lineEnd()), N && ko(u, a, _, o, c), c.polygonEnd()), f = c, u = d = p = null;
    }
    function A() {
      S.point = T, d && d.push(p = []), E = !0, y = !1, v = w = NaN;
    }
    function C() {
      u && (T(g, m), b && y && h.rejoin(), u.push(h.result())), S.point = x, y && f.lineEnd();
    }
    function T(_, j) {
      var N = r(_, j);
      if (d && p.push([_, j]), E)
        g = _, m = j, b = N, E = !1, N && (f.lineStart(), f.point(_, j));
      else if (N && y) f.point(_, j);
      else {
        var R = [v = Math.max(bn, Math.min(De, v)), w = Math.max(bn, Math.min(De, w))], I = [_ = Math.max(bn, Math.min(De, _)), j = Math.max(bn, Math.min(De, j))];
        kc(R, I, e, t, n, i) ? (y || (f.lineStart(), f.point(R[0], R[1])), f.point(I[0], I[1]), N || f.lineEnd(), M = !1) : N && (f.lineStart(), f.point(_, j), M = !1);
      }
      v = _, w = j, y = N;
    }
    return S;
  };
}
var Mi, _i, _n, kn, Ne = {
  sphere: dt,
  point: dt,
  lineStart: Fc,
  lineEnd: dt,
  polygonStart: dt,
  polygonEnd: dt
};
function Fc() {
  Ne.point = Nc, Ne.lineEnd = jc;
}
function jc() {
  Ne.point = Ne.lineEnd = dt;
}
function Nc(e, t) {
  e *= nt, t *= nt, _i = e, _n = U(t), kn = H(t), Ne.point = Pc;
}
function Pc(e, t) {
  e *= nt, t *= nt;
  var n = U(t), i = H(t), r = $(e - _i), o = H(r), s = U(r), a = i * s, l = kn * n - _n * i * o, c = _n * n + kn * i * o;
  Mi.add(Ot(vt(a * a + l * l), c)), _i = e, _n = n, kn = i;
}
function Ac(e) {
  return Mi = new fe(), le(e, Ne), +Mi;
}
var ki = [null, null], Rc = { type: "LineString", coordinates: ki };
function Tc(e, t) {
  return ki[0] = e, ki[1] = t, Ac(Rc);
}
function Lr(e, t, n) {
  var i = Me(e, t - W, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [r, o];
    });
  };
}
function Hr(e, t, n) {
  var i = Me(e, t - W, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [o, r];
    });
  };
}
function Jr() {
  var e, t, n, i, r, o, s, a, l = 10, c = l, f = 90, h = 360, u, d, p, g, m = 2.5;
  function b() {
    return { type: "MultiLineString", coordinates: v() };
  }
  function v() {
    return Me(dn(i / f) * f, n, f).map(p).concat(Me(dn(a / h) * h, s, h).map(g)).concat(Me(dn(t / l) * l, e, l).filter(function(w) {
      return $(w % f) > W;
    }).map(u)).concat(Me(dn(o / c) * c, r, c).filter(function(w) {
      return $(w % h) > W;
    }).map(d));
  }
  return b.lines = function() {
    return v().map(function(w) {
      return { type: "LineString", coordinates: w };
    });
  }, b.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        p(i).concat(
          g(s).slice(1),
          p(n).reverse().slice(1),
          g(a).reverse().slice(1)
        )
      ]
    };
  }, b.extent = function(w) {
    return arguments.length ? b.extentMajor(w).extentMinor(w) : b.extentMinor();
  }, b.extentMajor = function(w) {
    return arguments.length ? (i = +w[0][0], n = +w[1][0], a = +w[0][1], s = +w[1][1], i > n && (w = i, i = n, n = w), a > s && (w = a, a = s, s = w), b.precision(m)) : [[i, a], [n, s]];
  }, b.extentMinor = function(w) {
    return arguments.length ? (t = +w[0][0], e = +w[1][0], o = +w[0][1], r = +w[1][1], t > e && (w = t, t = e, e = w), o > r && (w = o, o = r, r = w), b.precision(m)) : [[t, o], [e, r]];
  }, b.step = function(w) {
    return arguments.length ? b.stepMajor(w).stepMinor(w) : b.stepMinor();
  }, b.stepMajor = function(w) {
    return arguments.length ? (f = +w[0], h = +w[1], b) : [f, h];
  }, b.stepMinor = function(w) {
    return arguments.length ? (l = +w[0], c = +w[1], b) : [l, c];
  }, b.precision = function(w) {
    return arguments.length ? (m = +w, u = Lr(o, r, 90), d = Hr(t, e, m), p = Lr(a, s, 90), g = Hr(i, n, m), b) : m;
  }, b.extentMajor([[-180, -90 + W], [180, 90 - W]]).extentMinor([[-180, -80 - W], [180, 80 + W]]);
}
function Cc(e, t) {
  var n = e[0] * nt, i = e[1] * nt, r = t[0] * nt, o = t[1] * nt, s = H(i), a = U(i), l = H(o), c = U(o), f = s * H(n), h = s * U(n), u = l * H(r), d = l * U(r), p = 2 * Tt(vt(Nr(o - i) + s * l * Nr(r - n))), g = U(p), m = p ? function(b) {
    var v = U(b *= p) / g, w = U(p - b) / g, y = w * f + v * u, E = w * h + v * d, M = w * a + v * c;
    return [
      Ot(E, y) * ut,
      Ot(M, vt(y * y + E * E)) * ut
    ];
  } : function() {
    return [n * ut, i * ut];
  };
  return m.distance = p, m;
}
const Gi = (e) => e;
var ci = new fe(), Fi = new fe(), Fo, jo, ji, Ni, se = {
  point: dt,
  lineStart: dt,
  lineEnd: dt,
  polygonStart: function() {
    se.lineStart = Ic, se.lineEnd = Dc;
  },
  polygonEnd: function() {
    se.lineStart = se.lineEnd = se.point = dt, ci.add($(Fi)), Fi = new fe();
  },
  result: function() {
    var e = ci / 2;
    return ci = new fe(), e;
  }
};
function Ic() {
  se.point = Uc;
}
function Uc(e, t) {
  se.point = No, Fo = ji = e, jo = Ni = t;
}
function No(e, t) {
  Fi.add(Ni * e - ji * t), ji = e, Ni = t;
}
function Dc() {
  No(Fo, jo);
}
var Pe = 1 / 0, Cn = Pe, Be = -Pe, In = Be, Un = {
  point: Oc,
  lineStart: dt,
  lineEnd: dt,
  polygonStart: dt,
  polygonEnd: dt,
  result: function() {
    var e = [[Pe, Cn], [Be, In]];
    return Be = In = -(Cn = Pe = 1 / 0), e;
  }
};
function Oc(e, t) {
  e < Pe && (Pe = e), e > Be && (Be = e), t < Cn && (Cn = t), t > In && (In = t);
}
var Pi = 0, Ai = 0, Oe = 0, Dn = 0, On = 0, _e = 0, Ri = 0, Ti = 0, Le = 0, Po, Ao, $t, te, Ut = {
  point: we,
  lineStart: Zr,
  lineEnd: Yr,
  polygonStart: function() {
    Ut.lineStart = Jc, Ut.lineEnd = Zc;
  },
  polygonEnd: function() {
    Ut.point = we, Ut.lineStart = Zr, Ut.lineEnd = Yr;
  },
  result: function() {
    var e = Le ? [Ri / Le, Ti / Le] : _e ? [Dn / _e, On / _e] : Oe ? [Pi / Oe, Ai / Oe] : [NaN, NaN];
    return Pi = Ai = Oe = Dn = On = _e = Ri = Ti = Le = 0, e;
  }
};
function we(e, t) {
  Pi += e, Ai += t, ++Oe;
}
function Zr() {
  Ut.point = Lc;
}
function Lc(e, t) {
  Ut.point = Hc, we($t = e, te = t);
}
function Hc(e, t) {
  var n = e - $t, i = t - te, r = vt(n * n + i * i);
  Dn += r * ($t + e) / 2, On += r * (te + t) / 2, _e += r, we($t = e, te = t);
}
function Yr() {
  Ut.point = we;
}
function Jc() {
  Ut.point = Yc;
}
function Zc() {
  Ro(Po, Ao);
}
function Yc(e, t) {
  Ut.point = Ro, we(Po = $t = e, Ao = te = t);
}
function Ro(e, t) {
  var n = e - $t, i = t - te, r = vt(n * n + i * i);
  Dn += r * ($t + e) / 2, On += r * (te + t) / 2, _e += r, r = te * e - $t * t, Ri += r * ($t + e), Ti += r * (te + t), Le += r * 3, we($t = e, te = t);
}
function To(e) {
  this._context = e;
}
To.prototype = {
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
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, Rt);
        break;
      }
    }
  },
  result: dt
};
var Ci = new fe(), li, Co, Io, He, Je, Qe = {
  point: dt,
  lineStart: function() {
    Qe.point = Wc;
  },
  lineEnd: function() {
    li && Uo(Co, Io), Qe.point = dt;
  },
  polygonStart: function() {
    li = !0;
  },
  polygonEnd: function() {
    li = null;
  },
  result: function() {
    var e = +Ci;
    return Ci = new fe(), e;
  }
};
function Wc(e, t) {
  Qe.point = Uo, Co = He = e, Io = Je = t;
}
function Uo(e, t) {
  He -= e, Je -= t, Ci.add(vt(He * He + Je * Je)), He = e, Je = t;
}
let Wr, Ln, zr, Vr;
class qr {
  constructor(t) {
    this._append = t == null ? Do : zc(t), this._radius = 4.5, this._ = "";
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
        if (this._append`M${t},${n}`, this._radius !== zr || this._append !== Ln) {
          const i = this._radius, r = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, zr = i, Ln = this._append, Vr = this._, this._ = r;
        }
        this._ += Vr;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Do(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function zc(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Do;
  if (t !== Wr) {
    const n = 10 ** t;
    Wr = t, Ln = function(r) {
      let o = 1;
      this._ += r[0];
      for (const s = r.length; o < s; ++o)
        this._ += Math.round(arguments[o] * n) / n + r[o];
    };
  }
  return Ln;
}
function yn(e, t) {
  let n = 3, i = 4.5, r, o;
  function s(a) {
    return a && (typeof i == "function" && o.pointRadius(+i.apply(this, arguments)), le(a, r(o))), o.result();
  }
  return s.area = function(a) {
    return le(a, r(se)), se.result();
  }, s.measure = function(a) {
    return le(a, r(Qe)), Qe.result();
  }, s.bounds = function(a) {
    return le(a, r(Un)), Un.result();
  }, s.centroid = function(a) {
    return le(a, r(Ut)), Ut.result();
  }, s.projection = function(a) {
    return arguments.length ? (r = a == null ? (e = null, Gi) : (e = a).stream, s) : e;
  }, s.context = function(a) {
    return arguments.length ? (o = a == null ? (t = null, new qr(n)) : new To(t = a), typeof i != "function" && o.pointRadius(i), s) : t;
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
    return t === null && (o = new qr(n)), s;
  }, s.projection(e).digits(n).context(t);
}
function Ki(e) {
  return function(t) {
    var n = new Ii();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function Ii() {
}
Ii.prototype = {
  constructor: Ii,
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
function Bi(e, t, n) {
  var i = e.clipExtent && e.clipExtent();
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), le(n, e.stream(Un)), t(Un.result()), i != null && e.clipExtent(i), e;
}
function Oo(e, t, n) {
  return Bi(e, function(i) {
    var r = t[1][0] - t[0][0], o = t[1][1] - t[0][1], s = Math.min(r / (i[1][0] - i[0][0]), o / (i[1][1] - i[0][1])), a = +t[0][0] + (r - s * (i[1][0] + i[0][0])) / 2, l = +t[0][1] + (o - s * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * s).translate([a, l]);
  }, n);
}
function Vc(e, t, n) {
  return Oo(e, [[0, 0], t], n);
}
function qc(e, t, n) {
  return Bi(e, function(i) {
    var r = +t, o = r / (i[1][0] - i[0][0]), s = (r - o * (i[1][0] + i[0][0])) / 2, a = -o * i[0][1];
    e.scale(150 * o).translate([s, a]);
  }, n);
}
function Kc(e, t, n) {
  return Bi(e, function(i) {
    var r = +t, o = r / (i[1][1] - i[0][1]), s = -o * i[0][0], a = (r - o * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * o).translate([s, a]);
  }, n);
}
var Kr = 16, Bc = H(30 * nt);
function Br(e, t) {
  return +t ? Xc(e, t) : Qc(e);
}
function Qc(e) {
  return Ki({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function Xc(e, t) {
  function n(i, r, o, s, a, l, c, f, h, u, d, p, g, m) {
    var b = c - i, v = f - r, w = b * b + v * v;
    if (w > 4 * t && g--) {
      var y = s + u, E = a + d, M = l + p, S = vt(y * y + E * E + M * M), x = Tt(M /= S), F = $($(M) - 1) < W || $(o - h) < W ? (o + h) / 2 : Ot(E, y), k = e(F, x), G = k[0], A = k[1], C = G - i, T = A - r, _ = v * C - b * T;
      (_ * _ / w > t || $((b * C + v * T) / w - 0.5) > 0.3 || s * u + a * d + l * p < Bc) && (n(i, r, o, s, a, l, G, A, F, y /= S, E /= S, M, g, m), m.point(G, A), n(G, A, F, y, E, M, c, f, h, u, d, p, g, m));
    }
  }
  return function(i) {
    var r, o, s, a, l, c, f, h, u, d, p, g, m = {
      point: b,
      lineStart: v,
      lineEnd: y,
      polygonStart: function() {
        i.polygonStart(), m.lineStart = E;
      },
      polygonEnd: function() {
        i.polygonEnd(), m.lineStart = v;
      }
    };
    function b(x, F) {
      x = e(x, F), i.point(x[0], x[1]);
    }
    function v() {
      h = NaN, m.point = w, i.lineStart();
    }
    function w(x, F) {
      var k = je([x, F]), G = e(x, F);
      n(h, u, f, d, p, g, h = G[0], u = G[1], f = x, d = k[0], p = k[1], g = k[2], Kr, i), i.point(h, u);
    }
    function y() {
      m.point = b, i.lineEnd();
    }
    function E() {
      v(), m.point = M, m.lineEnd = S;
    }
    function M(x, F) {
      w(r = x, F), o = h, s = u, a = d, l = p, c = g, m.point = w;
    }
    function S() {
      n(h, u, f, d, p, g, o, s, r, a, l, c, Kr, i), m.lineEnd = y, y();
    }
    return m;
  };
}
var $c = Ki({
  point: function(e, t) {
    this.stream.point(e * nt, t * nt);
  }
});
function tl(e) {
  return Ki({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function el(e, t, n, i, r) {
  function o(s, a) {
    return s *= i, a *= r, [t + e * s, n - e * a];
  }
  return o.invert = function(s, a) {
    return [(s - t) / e * i, (n - a) / e * r];
  }, o;
}
function Qr(e, t, n, i, r, o) {
  if (!o) return el(e, t, n, i, r);
  var s = H(o), a = U(o), l = s * e, c = a * e, f = s / e, h = a / e, u = (a * n - s * t) / e, d = (a * t + s * n) / e;
  function p(g, m) {
    return g *= i, m *= r, [l * g - c * m + t, n - c * g - l * m];
  }
  return p.invert = function(g, m) {
    return [i * (f * g - h * m + u), r * (d - h * g - f * m)];
  }, p;
}
function ot(e) {
  return Te(function() {
    return e;
  })();
}
function Te(e) {
  var t, n = 150, i = 480, r = 250, o = 0, s = 0, a = 0, l = 0, c = 0, f, h = 0, u = 1, d = 1, p = null, g = Or, m = null, b, v, w, y = Gi, E = 0.5, M, S, x, F, k;
  function G(_) {
    return x(_[0] * nt, _[1] * nt);
  }
  function A(_) {
    return _ = x.invert(_[0], _[1]), _ && [_[0] * ut, _[1] * ut];
  }
  G.stream = function(_) {
    return F && k === _ ? F : F = $c(tl(f)(g(M(y(k = _)))));
  }, G.preclip = function(_) {
    return arguments.length ? (g = _, p = void 0, T()) : g;
  }, G.postclip = function(_) {
    return arguments.length ? (y = _, m = b = v = w = null, T()) : y;
  }, G.clipAngle = function(_) {
    return arguments.length ? (g = +_ ? _c(p = _ * nt) : (p = null, Or), T()) : p * ut;
  }, G.clipExtent = function(_) {
    return arguments.length ? (y = _ == null ? (m = b = v = w = null, Gi) : Gc(m = +_[0][0], b = +_[0][1], v = +_[1][0], w = +_[1][1]), T()) : m == null ? null : [[m, b], [v, w]];
  }, G.scale = function(_) {
    return arguments.length ? (n = +_, C()) : n;
  }, G.translate = function(_) {
    return arguments.length ? (i = +_[0], r = +_[1], C()) : [i, r];
  }, G.center = function(_) {
    return arguments.length ? (o = _[0] % 360 * nt, s = _[1] % 360 * nt, C()) : [o * ut, s * ut];
  }, G.rotate = function(_) {
    return arguments.length ? (a = _[0] % 360 * nt, l = _[1] % 360 * nt, c = _.length > 2 ? _[2] % 360 * nt : 0, C()) : [a * ut, l * ut, c * ut];
  }, G.angle = function(_) {
    return arguments.length ? (h = _ % 360 * nt, C()) : h * ut;
  }, G.reflectX = function(_) {
    return arguments.length ? (u = _ ? -1 : 1, C()) : u < 0;
  }, G.reflectY = function(_) {
    return arguments.length ? (d = _ ? -1 : 1, C()) : d < 0;
  }, G.precision = function(_) {
    return arguments.length ? (M = Br(S, E = _ * _), T()) : vt(E);
  }, G.fitExtent = function(_, j) {
    return Oo(G, _, j);
  }, G.fitSize = function(_, j) {
    return Vc(G, _, j);
  }, G.fitWidth = function(_, j) {
    return qc(G, _, j);
  }, G.fitHeight = function(_, j) {
    return Kc(G, _, j);
  };
  function C() {
    var _ = Qr(n, 0, 0, u, d, h).apply(null, t(o, s)), j = Qr(n, i - _[0], r - _[1], u, d, h);
    return f = Mo(a, l, c), S = Si(t, j), x = Si(f, S), M = Br(S, E), T();
  }
  function T() {
    return F = k = null, G;
  }
  return function() {
    return t = e.apply(this, arguments), G.invert = t.invert && A, C();
  };
}
function Qi(e) {
  var t = 0, n = q / 3, i = Te(e), r = i(t, n);
  return r.parallels = function(o) {
    return arguments.length ? i(t = o[0] * nt, n = o[1] * nt) : [t * ut, n * ut];
  }, r;
}
function nl(e) {
  var t = H(e);
  function n(i, r) {
    return [i * t, U(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, Tt(r * t)];
  }, n;
}
function il(e, t) {
  var n = U(e), i = (n + U(t)) / 2;
  if ($(i) < W) return nl(e);
  var r = 1 + n * (2 * i - n), o = vt(r) / i;
  function s(a, l) {
    var c = vt(r - 2 * i * U(l)) / i;
    return [c * U(a *= i), o - c * H(a)];
  }
  return s.invert = function(a, l) {
    var c = o - l, f = Ot(a, $(c)) * Dt(c);
    return c * i < 0 && (f -= q * Dt(a) * Dt(c)), [f / i, Tt((r - (a * a + c * c) * i * i) / (2 * i))];
  }, s;
}
function wn() {
  return Qi(il).scale(155.424).center([0, 33.6442]);
}
function Lo(e) {
  return function(t, n) {
    var i = H(t), r = H(n), o = e(i * r);
    return o === 1 / 0 ? [2, 0] : [
      o * r * U(t),
      o * U(n)
    ];
  };
}
function rn(e) {
  return function(t, n) {
    var i = vt(t * t + n * n), r = e(i), o = U(r), s = H(r);
    return [
      Ot(t * o, i * s),
      Tt(i && n * o / i)
    ];
  };
}
var Ze = Lo(function(e) {
  return vt(2 / (1 + e));
});
Ze.invert = rn(function(e) {
  return 2 * Tt(e / 2);
});
function fi() {
  return ot(Ze).scale(124.75).clipAngle(180 - 1e-3);
}
var Ho = Lo(function(e) {
  return (e = xo(e)) && e / U(e);
});
Ho.invert = rn(function(e) {
  return e;
});
function rl() {
  return ot(Ho).scale(79.4188).clipAngle(180 - 1e-3);
}
function Vn(e, t) {
  return [e, An(qi((lt + t) / 2))];
}
Vn.invert = function(e, t) {
  return [e, 2 * Re(So(t)) - lt];
};
function ol() {
  return Jo(Vn).scale(961 / Rt);
}
function Jo(e) {
  var t = ot(e), n = t.center, i = t.scale, r = t.translate, o = t.clipExtent, s = null, a, l, c;
  t.scale = function(h) {
    return arguments.length ? (i(h), f()) : i();
  }, t.translate = function(h) {
    return arguments.length ? (r(h), f()) : r();
  }, t.center = function(h) {
    return arguments.length ? (n(h), f()) : n();
  }, t.clipExtent = function(h) {
    return arguments.length ? (h == null ? s = a = l = c = null : (s = +h[0][0], a = +h[0][1], l = +h[1][0], c = +h[1][1]), f()) : s == null ? null : [[s, a], [l, c]];
  };
  function f() {
    var h = q * i(), u = t(bc(t.rotate()).invert([0, 0]));
    return o(s == null ? [[u[0] - h, u[1] - h], [u[0] + h, u[1] + h]] : e === Vn ? [[Math.max(u[0] - h, s), a], [Math.min(u[0] + h, l), c]] : [[s, Math.max(u[1] - h, a)], [l, Math.min(u[1] + h, c)]]);
  }
  return f();
}
function vn(e) {
  return qi((lt + e) / 2);
}
function sl(e, t) {
  var n = H(e), i = e === t ? U(e) : An(n / H(t)) / An(vn(t) / vn(e)), r = n * oi(vn(e), i) / i;
  if (!i) return Vn;
  function o(s, a) {
    r > 0 ? a < -lt + W && (a = -lt + W) : a > lt - W && (a = lt - W);
    var l = r / oi(vn(a), i);
    return [l * U(i * s), r - l * H(i * s)];
  }
  return o.invert = function(s, a) {
    var l = r - a, c = Dt(i) * vt(s * s + l * l), f = Ot(s, $(l)) * Dt(l);
    return l * i < 0 && (f -= q * Dt(s) * Dt(l)), [f / i, 2 * Re(oi(r / c, 1 / i)) - lt];
  }, o;
}
function Xr() {
  return Qi(sl).scale(109.5).parallels([30, 30]);
}
function Hn(e, t) {
  return [e, t];
}
Hn.invert = Hn;
function Ui() {
  return ot(Hn).scale(152.63);
}
function al(e, t) {
  var n = H(e), i = e === t ? U(e) : (n - H(t)) / (t - e), r = n / i + e;
  if ($(i) < W) return Hn;
  function o(s, a) {
    var l = r - a, c = i * s;
    return [l * U(c), r - l * H(c)];
  }
  return o.invert = function(s, a) {
    var l = r - a, c = Ot(s, $(l)) * Dt(l);
    return l * i < 0 && (c -= q * Dt(s) * Dt(l)), [c / i, r - Dt(i) * vt(s * s + l * l)];
  }, o;
}
function $r() {
  return Qi(al).scale(131.154).center([0, 13.9389]);
}
var Ye = 1.340264, We = -0.081106, ze = 893e-6, Ve = 3796e-6, Jn = vt(3) / 2, cl = 12;
function Zo(e, t) {
  var n = Tt(Jn * U(t)), i = n * n, r = i * i * i;
  return [
    e * H(n) / (Jn * (Ye + 3 * We * i + r * (7 * ze + 9 * Ve * i))),
    n * (Ye + We * i + r * (ze + Ve * i))
  ];
}
Zo.invert = function(e, t) {
  for (var n = t, i = n * n, r = i * i * i, o = 0, s, a, l; o < cl && (a = n * (Ye + We * i + r * (ze + Ve * i)) - t, l = Ye + 3 * We * i + r * (7 * ze + 9 * Ve * i), n -= s = a / l, i = n * n, r = i * i * i, !($(s) < Eo)); ++o)
    ;
  return [
    Jn * e * (Ye + 3 * We * i + r * (7 * ze + 9 * Ve * i)) / H(n),
    Tt(U(n) / Jn)
  ];
};
function ll() {
  return ot(Zo).scale(177.158);
}
function Yo(e, t) {
  var n = H(t), i = H(e) * n;
  return [n * U(e) / i, U(t) / i];
}
Yo.invert = rn(Re);
function fl() {
  return ot(Yo).scale(144.049).clipAngle(60);
}
function Wo(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
Wo.invert = function(e, t) {
  var n = t, i = 25, r;
  do {
    var o = n * n, s = o * o;
    n -= r = (n * (1.007226 + o * (0.015085 + s * (-0.044475 + 0.028874 * o - 5916e-6 * s))) - t) / (1.007226 + o * (0.015085 * 3 + s * (-0.044475 * 7 + 0.028874 * 9 * o - 5916e-6 * 11 * s)));
  } while ($(r) > W && --i > 0);
  return [
    e / (0.8707 + (o = n * n) * (-0.131979 + o * (-0.013791 + o * o * o * (3971e-6 - 1529e-6 * o)))),
    n
  ];
};
function to() {
  return ot(Wo).scale(175.295);
}
function zo(e, t) {
  return [H(t) * U(e), U(t)];
}
zo.invert = rn(Tt);
function hl() {
  return ot(zo).scale(249.5).clipAngle(90 + W);
}
function Vo(e, t) {
  var n = H(t), i = 1 + H(e) * n;
  return [n * U(e) / i, U(t) / i];
}
Vo.invert = rn(function(e) {
  return 2 * Re(e);
});
function ul() {
  return ot(Vo).scale(250).clipAngle(142);
}
function qo(e, t) {
  return [An(qi((lt + t) / 2)), -e];
}
qo.invert = function(e, t) {
  return [-t, 2 * Re(So(e)) - lt];
};
function dl() {
  var e = Jo(qo), t = e.center, n = e.rotate;
  return e.center = function(i) {
    return arguments.length ? t([-i[1], i[0]]) : (i = t(), [i[1], -i[0]]);
  }, e.rotate = function(i) {
    return arguments.length ? n([i[0], i[1], i.length > 2 ? i[2] + 90 : 90]) : (i = n(), [i[0], i[1], i[2] - 90]);
  }, n([0, 0, 90]).scale(159.155);
}
var J = Math.abs, Xi = Math.atan, $i = Math.atan2, z = Math.cos, pl = Math.exp, Di = Math.floor, ml = Math.log, gl = Math.max, pe = Math.min, eo = Math.pow, Wt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, V = Math.sin, ve = Math.tan, K = 1e-6, tr = 1e-12, D = Math.PI, xt = D / 2, Xe = D / 4, Fe = tt(2), Bt = 180 / D, ie = D / 180;
function bl(e) {
  return e ? e / Math.sin(e) : 1;
}
function Lt(e) {
  return e > 1 ? xt : e < -1 ? -xt : Math.asin(e);
}
function Ce(e) {
  return e > 1 ? 0 : e < -1 ? D : Math.acos(e);
}
function tt(e) {
  return e > 0 ? Math.sqrt(e) : 0;
}
function er(e, t) {
  var n = z(t), i = bl(Ce(n * z(e /= 2)));
  return [2 * n * V(e) * i, V(t) * i];
}
er.invert = function(e, t) {
  if (!(e * e + 4 * t * t > D * D + K)) {
    var n = e, i = t, r = 25;
    do {
      var o = V(n), s = V(n / 2), a = z(n / 2), l = V(i), c = z(i), f = V(2 * i), h = l * l, u = c * c, d = s * s, p = 1 - u * a * a, g = p ? Ce(c * a) * tt(m = 1 / p) : m = 0, m, b = 2 * g * c * s - e, v = g * l - t, w = m * (u * d + g * c * a * h), y = m * (0.5 * o * f - g * 2 * l * s), E = m * 0.25 * (f * s - g * l * u * o), M = m * (h * a + g * d * c), S = y * E - M * w;
      if (!S) break;
      var x = (v * y - b * M) / S, F = (b * E - v * w) / S;
      n -= x, i -= F;
    } while ((J(x) > K || J(F) > K) && --r > 0);
    return [n, i];
  }
};
function yl() {
  return ot(er).scale(152.63);
}
function wl(e, t) {
  if (arguments.length < 2 && (t = e), t === 1) return Ze;
  if (t === 1 / 0) return Ko;
  function n(i, r) {
    var o = Ze(i / t, r);
    return o[0] *= e, o;
  }
  return n.invert = function(i, r) {
    var o = Ze.invert(i / e, r);
    return o[0] *= t, o;
  }, n;
}
function Ko(e, t) {
  return [
    e * z(t) / z(t /= 2),
    2 * V(t)
  ];
}
Ko.invert = function(e, t) {
  var n = 2 * Lt(t / 2);
  return [
    e * z(n / 2) / z(n),
    n
  ];
};
function vl() {
  var e = 2, t = Te(wl), n = t(e);
  return n.coefficient = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(169.529);
}
function El(e, t, n) {
  return t === void 0 && (t = 40), n === void 0 && (n = tr), function(i, r, o, s) {
    var a, l, c;
    o = o === void 0 ? 0 : +o, s = s === void 0 ? 0 : +s;
    for (var f = 0; f < t; f++) {
      var h = e(o, s), u = h[0] - i, d = h[1] - r;
      if (J(u) < n && J(d) < n) break;
      var p = u * u + d * d;
      if (p > a) {
        o -= l /= 2, s -= c /= 2;
        continue;
      }
      a = p;
      var g = (o > 0 ? -1 : 1) * n, m = (s > 0 ? -1 : 1) * n, b = e(o + g, s), v = e(o, s + m), w = (b[0] - h[0]) / g, y = (b[1] - h[1]) / g, E = (v[0] - h[0]) / m, M = (v[1] - h[1]) / m, S = M * w - y * E, x = (J(S) < 0.5 ? 0.5 : 1) / S;
      if (l = (d * E - u * M) * x, c = (u * y - d * w) * x, o += l, s += c, J(l) < n && J(c) < n) break;
    }
    return [o, s];
  };
}
function Bo(e, t) {
  var n = e * V(t), i = 30, r;
  do
    t -= r = (t + V(t) - n) / (1 + z(t));
  while (J(r) > K && --i > 0);
  return t / 2;
}
function Sl(e, t, n) {
  function i(r, o) {
    return [e * r * z(o = Bo(n, o)), t * V(o)];
  }
  return i.invert = function(r, o) {
    return o = Lt(o / t), [r / (e * z(o)), Lt((2 * o + V(2 * o)) / n)];
  }, i;
}
var Ie = Sl(Fe / xt, Fe, D);
function xl() {
  return ot(Ie).scale(169.529);
}
var Zn = 2.00276, Qo = 1.11072;
function Xo(e, t) {
  var n = Bo(D, t);
  return [Zn * e / (1 / z(t) + Qo / z(n)), (t + Fe * V(n)) / Zn];
}
Xo.invert = function(e, t) {
  var n = Zn * t, i = t < 0 ? -Xe : Xe, r = 25, o, s;
  do
    s = n - Fe * V(i), i -= o = (V(2 * i) + 2 * i - D * V(s)) / (2 * z(2 * i) + 2 + D * z(s) * Fe * z(i));
  while (J(o) > K && --r > 0);
  return s = n - Fe * V(i), [e * (1 / z(s) + Qo / z(i)) / Zn, s];
};
function $o(e) {
  var t = 0, n = Te(e), i = n(t);
  return i.parallel = function(r) {
    return arguments.length ? n(t = r * ie) : t * Bt;
  }, i;
}
function ue(e, t) {
  return [e * z(t), t];
}
ue.invert = function(e, t) {
  return [e / z(t), t];
};
function Ml() {
  return ot(ue).scale(152.63);
}
function _l(e) {
  if (!e) return ue;
  var t = 1 / ve(e);
  function n(i, r) {
    var o = t + e - r, s = o && i * z(r) / o;
    return [o * V(s), t - o * z(s)];
  }
  return n.invert = function(i, r) {
    var o = tt(i * i + (r = t - r) * r), s = t + e - o;
    return [o / z(s) * $i(i, r), s];
  }, n;
}
function kl() {
  return $o(_l).scale(123.082).center([0, 26.1441]).parallel(45);
}
function Gl(e) {
  var t = z(e);
  function n(i, r) {
    return [i * t, V(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, Lt(r * t)];
  }, n;
}
function no() {
  return $o(Gl).parallel(38.58).scale(195.044);
}
function ts(e, t) {
  var n = tt(8 / (3 * D));
  return [
    n * e * (1 - J(t) / D),
    n * t
  ];
}
ts.invert = function(e, t) {
  var n = tt(8 / (3 * D)), i = t / n;
  return [
    e / (n * (1 - J(i) / D)),
    i
  ];
};
function Fl() {
  return ot(ts).scale(165.664);
}
function es(e, t) {
  var n = tt(4 - 3 * V(J(t)));
  return [
    2 / tt(6 * D) * e * n,
    Wt(t) * tt(2 * D / 3) * (2 - n)
  ];
}
es.invert = function(e, t) {
  var n = 2 - J(t) / tt(2 * D / 3);
  return [
    e * tt(6 * D) / (2 * n),
    Wt(t) * Lt((4 - n * n) / 3)
  ];
};
function jl() {
  return ot(es).scale(165.664);
}
function ns(e, t) {
  var n = tt(D * (4 + D));
  return [
    2 / n * e * (1 + tt(1 - 4 * t * t / (D * D))),
    4 / n * t
  ];
}
ns.invert = function(e, t) {
  var n = tt(D * (4 + D)) / 2;
  return [
    e * n / (1 + tt(1 - t * t * (4 + D) / (4 * D))),
    t * n / 2
  ];
};
function Nl() {
  return ot(ns).scale(180.739);
}
function is(e, t) {
  var n = (2 + xt) * V(t);
  t /= 2;
  for (var i = 0, r = 1 / 0; i < 10 && J(r) > K; i++) {
    var o = z(t);
    t -= r = (t + V(t) * (o + 2) - n) / (2 * o * (1 + o));
  }
  return [
    2 / tt(D * (4 + D)) * e * (1 + z(t)),
    2 * tt(D / (4 + D)) * V(t)
  ];
}
is.invert = function(e, t) {
  var n = t * tt((4 + D) / D) / 2, i = Lt(n), r = z(i);
  return [
    e / (2 / tt(D * (4 + D)) * (1 + r)),
    Lt((i + n * (r + 2)) / (2 + xt))
  ];
};
function Pl() {
  return ot(is).scale(180.739);
}
function rs(e, t) {
  return [
    e * (1 + z(t)) / tt(2 + D),
    2 * t / tt(2 + D)
  ];
}
rs.invert = function(e, t) {
  var n = tt(2 + D), i = t * n / 2;
  return [
    n * e / (1 + z(i)),
    i
  ];
};
function Al() {
  return ot(rs).scale(173.044);
}
function os(e, t) {
  for (var n = (1 + xt) * V(t), i = 0, r = 1 / 0; i < 10 && J(r) > K; i++)
    t -= r = (t + V(t) - n) / (1 + z(t));
  return n = tt(2 + D), [
    e * (1 + z(t)) / n,
    2 * t / n
  ];
}
os.invert = function(e, t) {
  var n = 1 + xt, i = tt(n / 2);
  return [
    e * 2 * i / (1 + z(t *= i)),
    Lt((t + V(t)) / n)
  ];
};
function Rl() {
  return ot(os).scale(173.044);
}
var qn = 0.7109889596207567, Ae = 0.0528035274542;
function ss(e, t) {
  return t > -qn ? (e = Ie(e, t), e[1] += Ae, e) : ue(e, t);
}
ss.invert = function(e, t) {
  return t > -qn ? Ie.invert(e, t - Ae) : ue.invert(e, t);
};
function as(e, t) {
  return J(t) > qn ? (e = Ie(e, t), e[1] -= t > 0 ? Ae : -Ae, e) : ue(e, t);
}
as.invert = function(e, t) {
  return J(t) > qn ? Ie.invert(e, t + (t > 0 ? Ae : -Ae)) : ue.invert(e, t);
};
function Tl(e, t) {
  return J(e[0] - t[0]) < K && J(e[1] - t[1]) < K;
}
function io(e, t) {
  for (var n = -1, i = e.length, r = e[0], o, s, a, l = []; ++n < i; ) {
    o = e[n], s = (o[0] - r[0]) / t, a = (o[1] - r[1]) / t;
    for (var c = 0; c < t; ++c) l.push([r[0] + c * s, r[1] + c * a]);
    r = o;
  }
  return l.push(o), l;
}
function Cl(e) {
  var t = [], n, i, r, o, s, a, l, c = e[0].length;
  for (l = 0; l < c; ++l)
    n = e[0][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(io([
      [i + K, r + K],
      [i + K, o - K],
      [s - K, o - K],
      [s - K, a + K]
    ], 30));
  for (l = e[1].length - 1; l >= 0; --l)
    n = e[1][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(io([
      [s - K, a - K],
      [s - K, o + K],
      [i + K, o + K],
      [i + K, r - K]
    ], 30));
  return {
    type: "Polygon",
    coordinates: [zi(t)]
  };
}
function on(e, t, n) {
  var i, r;
  function o(l, c) {
    for (var f = c < 0 ? -1 : 1, h = t[+(c < 0)], u = 0, d = h.length - 1; u < d && l > h[u][2][0]; ++u) ;
    var p = e(l - h[u][1][0], c);
    return p[0] += e(h[u][1][0], f * c > f * h[u][0][1] ? h[u][0][1] : c)[0], p;
  }
  n ? o.invert = n(o) : e.invert && (o.invert = function(l, c) {
    for (var f = r[+(c < 0)], h = t[+(c < 0)], u = 0, d = f.length; u < d; ++u) {
      var p = f[u];
      if (p[0][0] <= l && l < p[1][0] && p[0][1] <= c && c < p[1][1]) {
        var g = e.invert(l - e(h[u][1][0], 0)[0], c);
        return g[0] += h[u][1][0], Tl(o(g[0], g[1]), [l, c]) ? g : null;
      }
    }
  });
  var s = ot(o), a = s.stream;
  return s.stream = function(l) {
    var c = s.rotate(), f = a(l), h = (s.rotate([0, 0]), a(l));
    return s.rotate(c), f.sphere = function() {
      le(i, h);
    }, f;
  }, s.lobes = function(l) {
    return arguments.length ? (i = Cl(l), t = l.map(function(c) {
      return c.map(function(f) {
        return [
          [f[0][0] * ie, f[0][1] * ie],
          [f[1][0] * ie, f[1][1] * ie],
          [f[2][0] * ie, f[2][1] * ie]
        ];
      });
    }), r = t.map(function(c) {
      return c.map(function(f) {
        var h = e(f[0][0], f[0][1])[0], u = e(f[2][0], f[2][1])[0], d = e(f[1][0], f[0][1])[1], p = e(f[1][0], f[1][1])[1], g;
        return d > p && (g = d, d = p, p = g), [[h, d], [u, p]];
      });
    }), s) : t.map(function(c) {
      return c.map(function(f) {
        return [
          [f[0][0] * Bt, f[0][1] * Bt],
          [f[1][0] * Bt, f[1][1] * Bt],
          [f[2][0] * Bt, f[2][1] * Bt]
        ];
      });
    });
  }, t != null && s.lobes(t), s;
}
var Il = [[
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
function Ul() {
  return on(Xo, Il).scale(160.857);
}
var Dl = [[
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
function ro() {
  return on(as, Dl).scale(152.63);
}
var Ol = [[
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
function Ll() {
  return on(Ie, Ol).scale(169.529);
}
var Hl = [[
  // northern hemisphere
  [[-180, 35], [-30, 90], [0, 35]],
  [[0, 35], [30, 90], [180, 35]]
], [
  // southern hemisphere
  [[-180, -10], [-102, -90], [-65, -10]],
  [[-65, -10], [5, -90], [77, -10]],
  [[77, -10], [103, -90], [180, -10]]
]];
function Jl() {
  return on(ss, Hl, El).rotate([-20, -55]).scale(164.263).center([0, -5.4036]);
}
var Zl = [[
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
function Yl() {
  return on(ue, Zl).scale(152.63).rotate([-20, 0]);
}
function Wl(e) {
  function t(n, i) {
    if (J(J(i) - xt) < K) return [0, i < 0 ? -2 : 2];
    var r = V(i), o = eo((1 + r) / (1 - r), e / 2), s = 0.5 * (o + 1 / o) + z(n *= e);
    return [
      2 * V(n) / s,
      (o - 1 / o) / s
    ];
  }
  return t.invert = function(n, i) {
    var r = J(i);
    if (J(r - 2) < K) return n ? null : [0, Wt(i) * xt];
    if (r > 2) return null;
    n /= 2, i /= 2;
    var o = n * n, s = i * i, a = 2 * i / (1 + o + s);
    return a = eo((1 + a) / (1 - a), 1 / e), [
      $i(2 * n, 1 - o - s) / e,
      Lt((a - 1) / (a + 1))
    ];
  }, t;
}
function zl() {
  var e = 0.5, t = Te(Wl), n = t(e);
  return n.spacing = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(124.75);
}
function cs(e, t) {
  return [e, 1.25 * ml(ve(Xe + 0.4 * t))];
}
cs.invert = function(e, t) {
  return [e, 2.5 * Xi(pl(0.8 * t)) - 0.625 * D];
};
function Vl() {
  return ot(cs).scale(108.318);
}
function ls(e, t) {
  var n = t * t, i = n * n, r = n * i;
  return [
    e * (0.84719 - 0.13063 * n + r * r * (-0.04515 + 0.05494 * n - 0.02326 * i + 331e-5 * r)),
    t * (1.01183 + i * i * (-0.02625 + 0.01926 * n - 396e-5 * i))
  ];
}
ls.invert = function(e, t) {
  var n = t, i = 25, r, o, s, a;
  do
    o = n * n, s = o * o, n -= r = (n * (1.01183 + s * s * (-0.02625 + 0.01926 * o - 396e-5 * s)) - t) / (1.01183 + s * s * (9 * -0.02625 + 11 * 0.01926 * o + 13 * -396e-5 * s));
  while (J(r) > tr && --i > 0);
  return o = n * n, s = o * o, a = o * s, [
    e / (0.84719 - 0.13063 * o + a * a * (-0.04515 + 0.05494 * o - 0.02326 * s + 331e-5 * a)),
    n
  ];
};
function ql() {
  return ot(ls).scale(175.295);
}
function fs(e, t) {
  if (J(t) < K) return [e, 0];
  var n = ve(t), i = e * V(t);
  return [
    V(i) / n,
    t + (1 - z(i)) / n
  ];
}
fs.invert = function(e, t) {
  if (J(t) < K) return [e, 0];
  var n = e * e + t * t, i = t * 0.5, r = 10, o;
  do {
    var s = ve(i), a = 1 / z(i), l = n - 2 * t * i + i * i;
    i -= o = (s * l + 2 * (i - t)) / (2 + l * a * a + 2 * (i - t) * s);
  } while (J(o) > K && --r > 0);
  return s = ve(i), [
    (J(t) < J(i + 1 / s) ? Lt(e * s) : Wt(t) * Wt(e) * (Ce(J(e * s)) + xt)) / V(i),
    i
  ];
};
function Kl() {
  return ot(fs).scale(103.74);
}
var At = [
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
At.forEach(function(e) {
  e[1] *= 1.593415793900743;
});
function hs(e, t) {
  var n = pe(18, J(t) * 36 / D), i = Di(n), r = n - i, o = (h = At[i])[0], s = h[1], a = (h = At[++i])[0], l = h[1], c = (h = At[pe(19, ++i)])[0], f = h[1], h;
  return [
    e * (a + r * (c - o) / 2 + r * r * (c - 2 * a + o) / 2),
    Wt(t) * (l + r * (f - s) / 2 + r * r * (f - 2 * l + s) / 2)
  ];
}
hs.invert = function(e, t) {
  var n = t * 90, i = pe(18, J(n / 5)), r = gl(0, Di(i));
  do {
    var o = At[r][1], s = At[r + 1][1], a = At[pe(19, r + 2)][1], l = a - o, c = a - 2 * s + o, f = 2 * (J(t) - s) / l, h = c / l, u = f * (1 - h * f * (1 - 2 * h * f));
    if (u >= 0 || r === 1) {
      n = (t >= 0 ? 5 : -5) * (u + i);
      var d = 50, p;
      do
        i = pe(18, J(n) / 5), r = Di(i), u = i - r, o = At[r][1], s = At[r + 1][1], a = At[pe(19, r + 2)][1], n -= (p = Wt(t) * (s + u * (a - o) / 2 + u * u * (a - 2 * s + o) / 2) - t) * Bt;
      while (J(p) > tr && --d > 0);
      break;
    }
  } while (--r >= 0);
  var g = At[r][0], m = At[r + 1][0], b = At[pe(19, r + 2)][0];
  return [
    e / (m + u * (b - g) / 2 + u * u * (b - 2 * m + g) / 2),
    n * ie
  ];
};
function Bl() {
  return ot(hs).scale(152.63);
}
function Ql(e) {
  function t(n, i) {
    var r = z(i), o = (e - 1) / (e - r * z(n));
    return [
      o * r * V(n),
      o * V(i)
    ];
  }
  return t.invert = function(n, i) {
    var r = n * n + i * i, o = tt(r), s = (e - tt(1 - r * (e + 1) / (e - 1))) / ((e - 1) / o + o / (e - 1));
    return [
      $i(n * s, o * tt(1 - s * s)),
      o ? Lt(i * s / o) : 0
    ];
  }, t;
}
function Xl(e, t) {
  var n = Ql(e);
  if (!t) return n;
  var i = z(t), r = V(t);
  function o(s, a) {
    var l = n(s, a), c = l[1], f = c * r / (e - 1) + i;
    return [
      l[0] * i / f,
      c / f
    ];
  }
  return o.invert = function(s, a) {
    var l = (e - 1) / (e - 1 - a * r);
    return n.invert(l * s, l * a * i);
  }, o;
}
function oo() {
  var e = 2, t = 0, n = Te(Xl), i = n(e, t);
  return i.distance = function(r) {
    return arguments.length ? n(e = +r, t) : e;
  }, i.tilt = function(r) {
    return arguments.length ? n(e, t = r * ie) : t * Bt;
  }, i.scale(432.147).clipAngle(Ce(1 / e) * Bt - 1e-6);
}
function us(e, t) {
  var n = ve(t / 2), i = V(Xe * n);
  return [
    e * (0.74482 - 0.34588 * i * i),
    1.70711 * n
  ];
}
us.invert = function(e, t) {
  var n = t / 1.70711, i = V(Xe * n);
  return [
    e / (0.74482 - 0.34588 * i * i),
    2 * Xi(n)
  ];
};
function $l() {
  return ot(us).scale(146.153);
}
function ds(e, t) {
  if (J(t) < K) return [e, 0];
  var n = J(t / xt), i = Lt(n);
  if (J(e) < K || J(J(t) - xt) < K) return [0, Wt(t) * D * ve(i / 2)];
  var r = z(i), o = J(D / e - e / D) / 2, s = o * o, a = r / (n + r - 1), l = a * (2 / n - 1), c = l * l, f = c + s, h = a - c, u = s + a;
  return [
    Wt(e) * D * (o * h + tt(s * h * h - f * (a * a - c))) / f,
    Wt(t) * D * (l * u - o * tt((s + 1) * f - u * u)) / f
  ];
}
ds.invert = function(e, t) {
  if (J(t) < K) return [e, 0];
  if (J(e) < K) return [0, xt * V(2 * Xi(t / D))];
  var n = (e /= D) * e, i = (t /= D) * t, r = n + i, o = r * r, s = -J(t) * (1 + r), a = s - 2 * i + n, l = -2 * s + 1 + 2 * i + o, c = i / l + (2 * a * a * a / (l * l * l) - 9 * s * a / (l * l)) / 27, f = (s - a * a / (3 * l)) / l, h = 2 * tt(-f / 3), u = Ce(3 * c / (f * h)) / 3;
  return [
    D * (r - 1 + tt(1 + 2 * (n - i) + o)) / (2 * e),
    Wt(t) * D * (-h * z(u + D / 3) - a / (3 * l))
  ];
};
function tf() {
  return ot(ds).scale(79.4183);
}
function ps(e, t) {
  var n = er(e, t);
  return [
    (n[0] + e / xt) / 2,
    (n[1] + t) / 2
  ];
}
ps.invert = function(e, t) {
  var n = e, i = t, r = 25;
  do {
    var o = z(i), s = V(i), a = V(2 * i), l = s * s, c = o * o, f = V(n), h = z(n / 2), u = V(n / 2), d = u * u, p = 1 - c * h * h, g = p ? Ce(o * h) * tt(m = 1 / p) : m = 0, m, b = 0.5 * (2 * g * o * u + n / xt) - e, v = 0.5 * (g * s + i) - t, w = 0.5 * m * (c * d + g * o * h * l) + 0.5 / xt, y = m * (f * a / 4 - g * s * u), E = 0.125 * m * (a * u - g * s * c * f), M = 0.5 * m * (l * h + g * d * o) + 0.5, S = y * E - M * w, x = (v * y - b * M) / S, F = (b * E - v * w) / S;
    n -= x, i -= F;
  } while ((J(x) > K || J(F) > K) && --r > 0);
  return [n, i];
};
function so() {
  return ot(ps).scale(158.837);
}
const ef = {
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
class nf {
  constructor(t, n, i, r, o = {}) {
    this._lons = t, this._lats = n, this._opts = { ...ef, ...o };
    const s = t.length, a = n.length;
    this._nlon = s, this._nlat = a, this._u = Yn(i, a, s), this._v = Yn(r, a, s);
    let l = 1 / 0, c = -1 / 0;
    for (let f = 0; f < this._u.length; f++) {
      const h = Math.hypot(this._u[f], this._v[f]);
      isFinite(h) && (h < l && (l = h), h > c && (c = h));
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
    const r = this._opts, o = this._nlon, s = this._nlat, a = "http://www.w3.org/2000/svg", l = r.density ?? Math.max(1, Math.round(o / 30)), c = r.cmap ? Xt(r.cmap) : null, f = this._maxM - this._minM || 1;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let h = 0; h < s; h += l)
      for (let u = 0; u < o; u += l) {
        const d = h * o + u, p = this._u[d], g = this._v[d];
        if (!isFinite(p) || !isFinite(g)) continue;
        const m = Math.hypot(p, g);
        if (m === 0) continue;
        const b = n([this._lons[u], this._lats[h]]);
        if (!b) continue;
        const v = 0.5, w = n([this._lons[u] + v, this._lats[h]]), y = n([this._lons[u], this._lats[h] + v]);
        if (!w || !y) continue;
        const E = (w[0] - b[0]) / v, M = (w[1] - b[1]) / v, S = (y[0] - b[0]) / v, x = (y[1] - b[1]) / v, F = Math.min(m, this._maxM) / this._maxM * r.scale, k = p / m, G = g / m, A = (E * k + S * G) * F / Math.hypot(E, M), C = (M * k + x * G) * F / Math.hypot(E, M), T = c ? `rgb(${c(Math.max(0, Math.min(1, (m - this._minM) / f))).join(",")})` : r.color, _ = b[0] - A / 2, j = b[1] - C / 2, N = b[0] + A / 2, R = b[1] + C / 2, I = document.createElementNS(a, "line");
        I.setAttribute("x1", _), I.setAttribute("y1", j), I.setAttribute("x2", N), I.setAttribute("y2", R), I.setAttribute("stroke", T), I.setAttribute("stroke-width", r.linewidth), I.setAttribute("stroke-linecap", "round"), t.appendChild(I);
        const O = Math.atan2(C, A), L = r.headSize, Q = N - L * Math.cos(O - Math.PI / 7), it = R - L * Math.sin(O - Math.PI / 7), X = N - L * Math.cos(O + Math.PI / 7), B = R - L * Math.sin(O + Math.PI / 7), st = document.createElementNS(a, "polygon");
        st.setAttribute("points", `${N},${R} ${Q},${it} ${X},${B}`), st.setAttribute("fill", T), t.appendChild(st);
      }
  }
}
function Yn(e, t, n) {
  if (e instanceof Float32Array || e instanceof Float64Array || !Array.isArray(e[0])) return e;
  const r = new Float32Array(t * n);
  for (let o = 0; o < t; o++)
    for (let s = 0; s < n; s++)
      r[o * n + s] = e[o][s];
  return r;
}
const rf = {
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
class of {
  constructor(t, n, i, r, o = {}) {
    this._lons = t, this._lats = n, this._opts = { ...rf, ...o };
    const s = t.length, a = n.length;
    this._nlon = s, this._nlat = a, this._u = Yn(i, a, s), this._v = Yn(r, a, s);
    let l = 1 / 0, c = -1 / 0;
    for (let f = 0; f < this._u.length; f++) {
      const h = Math.hypot(this._u[f], this._v[f]);
      isFinite(h) && (h < l && (l = h), h > c && (c = h));
    }
    this._minM = o.vmin ?? l, this._maxM = o.vmax ?? c;
  }
  render(t, n, i) {
    const r = this._opts, o = this._nlon, s = this._nlat, a = "http://www.w3.org/2000/svg", l = r.density ?? Math.max(1, Math.round(o / 24)), c = r.cmap ? Xt(r.cmap) : null, f = this._maxM - this._minM || 1, h = r.length;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let u = 0; u < s; u += l)
      for (let d = 0; d < o; d += l) {
        const p = u * o + d, g = this._u[p], m = this._v[p];
        if (!isFinite(g) || !isFinite(m)) continue;
        const b = n([this._lons[d], this._lats[u]]);
        if (!b || !isFinite(b[0]) || !isFinite(b[1])) continue;
        const v = 0.5, w = n([this._lons[d] + v, this._lats[u]]), y = n([this._lons[d], this._lats[u] + v]);
        if (!w || !y) continue;
        const E = (w[0] - b[0]) / v, M = (w[1] - b[1]) / v, S = (y[0] - b[0]) / v, x = (y[1] - b[1]) / v, F = Math.hypot(E, M) || 1, k = Math.hypot(g, m), G = c ? `rgb(${c(Math.max(0, Math.min(1, (k - this._minM) / f))).join(",")})` : r.color;
        if (k < r.half / 2) {
          const Et = document.createElementNS(a, "circle");
          Et.setAttribute("cx", b[0]), Et.setAttribute("cy", b[1]), Et.setAttribute("r", 2.5), Et.setAttribute("fill", "none"), Et.setAttribute("stroke", G), Et.setAttribute("stroke-width", r.linewidth), t.appendChild(Et);
          continue;
        }
        const A = -g / k, C = -m / k, T = (E * A + S * C) / F, _ = (M * A + x * C) / F, j = Math.hypot(T, _) || 1, N = T / j, R = _ / j, I = r.flip ? -1 : 1, O = -R * I, L = N * I, Q = b[0] + N * h, it = b[1] + R * h, X = [`M${b[0].toFixed(2)},${b[1].toFixed(2)}L${Q.toFixed(2)},${it.toFixed(2)}`];
        let B = k;
        const st = Math.floor(B / r.pennant);
        B -= st * r.pennant;
        const pt = Math.floor(B / r.full);
        B -= pt * r.full;
        const Ct = Math.round(B / r.half), at = h / 6, Nt = h * 0.55;
        let mt = 0;
        for (let Et = 0; Et < st; Et++) {
          const ae = Q - N * mt, ce = it - R * mt, ys = Q - N * (mt + at), ws = it - R * (mt + at), Kn = document.createElementNS(a, "polygon");
          Kn.setAttribute(
            "points",
            `${ae.toFixed(2)},${ce.toFixed(2)} ${(ae + O * Nt).toFixed(2)},${(ce + L * Nt).toFixed(2)} ${ys.toFixed(2)},${ws.toFixed(2)}`
          ), Kn.setAttribute("fill", G), t.appendChild(Kn), mt += at * 1.6;
        }
        st > 0 && (mt += at * 0.4);
        for (let Et = 0; Et < pt; Et++) {
          const ae = Q - N * mt, ce = it - R * mt;
          X.push(`M${ae.toFixed(2)},${ce.toFixed(2)}L${(ae + O * Nt - N * at * 0.6).toFixed(2)},${(ce + L * Nt - R * at * 0.6).toFixed(2)}`), mt += at;
        }
        for (let Et = 0; Et < Ct; Et++) {
          mt === 0 && (mt = at);
          const ae = Q - N * mt, ce = it - R * mt;
          X.push(`M${ae.toFixed(2)},${ce.toFixed(2)}L${(ae + O * Nt * 0.5 - N * at * 0.3).toFixed(2)},${(ce + L * Nt * 0.5 - R * at * 0.3).toFixed(2)}`), mt += at;
        }
        const Ee = document.createElementNS(a, "path");
        Ee.setAttribute("d", X.join("")), Ee.setAttribute("stroke", G), Ee.setAttribute("stroke-width", r.linewidth), Ee.setAttribute("stroke-linecap", "round"), Ee.setAttribute("fill", "none"), t.appendChild(Ee);
      }
  }
}
const ms = {
  // ── cylindrical ──
  equirectangular: Ui,
  platecarree: Ui,
  mercator: ol,
  transversemercator: dl,
  miller: Vl,
  cylindricalequalarea: no,
  lambertcylindrical: no,
  // ── pseudocylindrical ──
  naturalearth: to,
  naturalearth1: to,
  naturalearth2: ql,
  robinson: Bl,
  mollweide: xl,
  sinusoidal: Ml,
  equalearth: ll,
  eckert1: Fl,
  eckert2: jl,
  eckert3: Nl,
  eckert4: Pl,
  eckert5: Al,
  eckert6: Rl,
  // ── azimuthal ──
  orthographic: hl,
  stereographic: ul,
  azimuthalequalarea: fi,
  equalarea: fi,
  lambertazimuthalequalarea: fi,
  azimuthalequidistant: rl,
  gnomonic: fl,
  nearsideperspective: oo,
  satellite: oo,
  // ── conic ──
  conicequalarea: wn,
  coniquequalarea: wn,
  // legacy typo — kept for back-compat
  albersequalarea: wn,
  albers: wn,
  conicconformal: Xr,
  lambertconformal: Xr,
  conicequidistant: $r,
  equidistantconic: $r,
  // ── other / interrupted ──
  aitoff: yl,
  hammer: vl,
  winkeltripel: so,
  winkel3: so,
  bonne: kl,
  polyconic: Kl,
  lagrange: zl,
  vandergrinten: tf,
  times: $l,
  interruptedgoodehomolosine: ro,
  interruptedhomolosine: ro,
  interruptedmollweide: Ll,
  interruptedsinusoidal: Yl,
  interruptedboggs: Ul,
  interruptedsinumollweide: Jl
}, sf = /* @__PURE__ */ new Set([
  "conicequalarea",
  "coniquequalarea",
  "albersequalarea",
  "albers",
  "conicconformal",
  "lambertconformal",
  "conicequidistant",
  "equidistantconic"
]), af = /* @__PURE__ */ new Set([
  "orthographic",
  "stereographic",
  "azimuthalequalarea",
  "equalarea",
  "lambertazimuthalequalarea",
  "azimuthalequidistant",
  "gnomonic",
  "nearsideperspective",
  "satellite"
]), cf = Object.keys(ms);
function gs(e) {
  return (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
}
function lf(e) {
  const t = gs(e), n = ms[t];
  return n || (console.warn(`[GeoMap] Unknown projection '${e}' — falling back to equirectangular. Known: ${cf.join(", ")}`), Ui);
}
const ao = 960;
class Ef {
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
      interactive: f = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: h = null,
      // Projection parameters (cartopy-style)
      parallels: u = null,
      // [lat1, lat2] for conic projections
      clipAngle: d = null,
      // degrees — azimuthal clip disc
      distance: p = null,
      // satellite / NearsidePerspective: multiples of Earth radius
      tilt: g = null,
      // satellite tilt in degrees
      precision: m = null
      // adaptive resampling precision
    } = n;
    this._background = r, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._fieldData = null, this._gratEl = null, this._activeAnims = [], this._extent = h || null, this._projName = i, this._projKey = gs(i), this._projParams = { parallels: u, clipAngle: d, distance: p, tilt: g, precision: m }, this._bgImageData = null, this._gridlines = null, this._geoLayers = [];
    const b = this._el.getBoundingClientRect();
    this._w = b.width || 900, this._h = b.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = r, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const w = "http://www.w3.org/2000/svg";
    if (this._NS = w, this._svg = document.createElementNS(w, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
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
    })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", this._onClick.bind(this)), f && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = lf(i)(), this._applyProjParams(), this._proj.fitSize([this._w, this._h], { type: "Sphere" }), l && this._proj.rotate ? this._proj.rotate(l) : (a[0] !== 0 || a[1] !== 0) && this._proj.rotate && this._proj.rotate([-a[0], -a[1], 0]), h) {
      const [y, E, M, S] = h, x = Math.min(this._w, this._h) * 0.04, F = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[y, M], [y, S], [E, S], [E, M], [y, M]]]
        }
      };
      this._proj.fitExtent([[x, x], [this._w - x, this._h - x]], F);
    }
    this._path = yn().projection(this._proj), this._sphereSvg = document.createElementNS(w, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(w, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", r), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), o && (this._gratEl = document.createElementNS(w, "path"), this._gratEl.setAttribute("d", this._path(Jr()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", s), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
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
    const o = ++this._nextId, { cmap: s = "viridis", alpha: a = 0.85, vmin: l = null, vmax: c = null } = r, f = ui(t, n, i, l, c);
    return this._rasterize(f, t, n, Xt(s), a, null), this._storeField(t, n, f, r), this._layers.push({ id: o, type: "pcolormesh", lons: t, lats: n, field: i, opts: r }), o;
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
    return this._insertFieldGroup(l), this._storeField(t, n, ui(t, n, i, s, a), r), this._layers.push({ id: o, type: "contourf", lons: t, lats: n, field: i, opts: r, svgGroup: l }), o;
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
    const i = fc.has(t), r = t === "coastlines" ? "rgba(200,220,255,0.85)" : i ? "none" : "rgba(180,180,200,0.5)", {
      color: o = r,
      linewidth: s = 0.8,
      opacity: a = 1,
      url: l = null,
      // Areal features (land/ocean/lakes) fill by default; line features don't.
      fill: c = i ? hc[t] : "none",
      scale: f = "110m"
    } = n, h = this._featureGroups.find((b) => b.type === t);
    if (h)
      return h.opts = { color: o, linewidth: s, opacity: a, fill: c }, h.svgGroup.setAttribute("opacity", String(a)), h.geojson && this._renderFeature(h), this;
    const u = l || pc(t, f);
    if (!u)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const d = this._NS, p = document.createElementNS(d, "g");
    p.setAttribute("class", `tp-feature-${t}`), p.setAttribute("opacity", String(a)), (i && c && c !== "none" ? this._sphereSvg : this._svg).appendChild(p);
    const m = { type: t, opts: { color: o, linewidth: s, opacity: a, fill: c }, svgGroup: p, geojson: null };
    return this._featureGroups.push(m), fetch(u).then((b) => b.json()).then((b) => {
      m.geojson = b, this._renderFeature(m);
    }).catch((b) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, b)), this;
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
    const c = new nf(t, n, i, r, o);
    return c.render(l, (f) => this._proj(f), this._w), this._layers.push({ id: s, type: "quiver", lons: t, lats: n, u: i, v: r, opts: o, svgGroup: l, qLayer: c }), s;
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
    const f = document.createElementNS(l, "circle"), h = document.createElementNS(l, "circle");
    c.appendChild(h), c.appendChild(f);
    let u = null;
    r && (u = document.createElementNS(l, "text"), u.setAttribute("font-size", "11"), u.setAttribute("font-family", "system-ui, sans-serif"), u.setAttribute("fill", "#e2e8f0"), u.setAttribute("paint-order", "stroke"), u.setAttribute("stroke", "rgba(0,0,0,0.85)"), u.setAttribute("stroke-width", "3"), u.textContent = r, c.appendChild(u));
    const d = { lat: t, lon: n, color: o, size: s, ringColor: a, label: r, svgEl: c, circleEl: f, ringEl: h, labelEl: u, id: ++this._nextId };
    return this._markers.push(d), this._svg.appendChild(c), this._renderMarker(d), d.id;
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
      l = hi(s, a, c.lons, c.lats, c.get, c.nlon, c.nlat);
    }
    for (const c of this._clickHandlers) c({ lat: a, lon: s, value: l, x: i, y: r });
  }
  _setupInteraction() {
    let t = !1, n = !1, i, r, o, s;
    this._canvas.style.cursor = "grab", this._canvas.addEventListener("mousedown", (c) => {
      t = !0, n = !1, i = c.clientX, r = c.clientY;
      const f = this._proj.translate();
      o = f[0], s = f[1], this._canvas.style.cursor = "grabbing", c.preventDefault();
    });
    const a = (c) => {
      if (!t) return;
      const f = c.clientX - i, h = c.clientY - r;
      (Math.abs(f) > 3 || Math.abs(h) > 3) && (n = !0), this._proj.translate([o + f, s + h]), this._redrawAll();
    }, l = () => {
      t && (t = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", a), window.addEventListener("mouseup", l), this._canvas.addEventListener("click", (c) => {
      n && (c.stopImmediatePropagation(), n = !1);
    }, !0), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const f = c.deltaY < 0 ? 1.12 : 1 / 1.12, h = this._canvas.getBoundingClientRect(), u = c.clientX - h.left, d = c.clientY - h.top, p = this._proj.scale(), g = this._proj.translate(), m = p * f, b = u - (u - g[0]) * (m / p), v = d - (d - g[1]) * (m / p);
      this._proj.scale(m).translate([b, v]), this._redrawAll();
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
    return af.has(this._projKey);
  }
  /** True when the active projection takes standard parallels. */
  get isConic() {
    return sf.has(this._projKey);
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
      opacity: f = 1,
      drawLabels: h = !1,
      labelColor: u = "rgba(226,232,240,0.92)",
      labelSize: d = 10,
      labelPadding: p = 4,
      dms: g = !1
    } = t.opts;
    t.svgGroup.innerHTML = "", t.svgGroup.setAttribute("opacity", String(f));
    const m = i ?? En(-180, 180, o), b = r ?? En(-90, 90, s), v = m.map((S) => ({
      lon: S,
      coords: En(-90, 90, 2).map((x) => [S, x])
    })), w = b.map((S) => ({
      lat: S,
      coords: En(-180, 180, 2).map((x) => [x, S])
    })), y = di(c), E = (S) => {
      const x = document.createElementNS(n, "path");
      return x.setAttribute("d", this._path({ type: "LineString", coordinates: S }) || ""), x.setAttribute("fill", "none"), x.setAttribute("stroke", a), x.setAttribute("stroke-width", String(l)), y && x.setAttribute("stroke-dasharray", y), t.svgGroup.appendChild(x), x;
    };
    for (const S of v) E(S.coords);
    for (const S of w) E(S.coords);
    if (!h) return;
    const M = (S, x, F, k, G) => {
      const A = document.createElementNS(n, "text");
      A.setAttribute("x", String(S)), A.setAttribute("y", String(x)), A.setAttribute("font-size", String(d)), A.setAttribute("font-family", "system-ui, sans-serif"), A.setAttribute("fill", u), A.setAttribute("text-anchor", k), A.setAttribute("dominant-baseline", G), A.setAttribute("paint-order", "stroke"), A.setAttribute("stroke", "rgba(0,0,0,0.8)"), A.setAttribute("stroke-width", "3"), A.textContent = F, t.svgGroup.appendChild(A);
    };
    for (const S of v) {
      const x = S.coords.map((k) => this._proj(k)).filter((k) => this._inView(k));
      if (!x.length) continue;
      const F = x.reduce((k, G) => G[1] > k[1] ? G : k);
      M(
        F[0],
        Math.min(F[1] + p + d, this._h - 2),
        ff(S.lon, g),
        "middle",
        "hanging"
      );
    }
    for (const S of w) {
      const x = S.coords.map((k) => this._proj(k)).filter((k) => this._inView(k));
      if (!x.length) continue;
      const F = x.reduce((k, G) => G[0] < k[0] ? G : k);
      M(
        Math.max(F[0] - p, 2),
        F[1],
        hf(S.lat, g),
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
      r.closed && o.length > 1 && (o = [...o, o[0]]), r.geodesic && (o = uf(o, r.geodesicSteps ?? 24));
      const s = r.fill && r.fill !== "none" ? { type: "Polygon", coordinates: [o] } : { type: "LineString", coordinates: o }, a = document.createElementNS(n, "path");
      a.setAttribute("d", this._path(s) || ""), a.setAttribute("fill", r.fill || "none"), a.setAttribute("stroke", r.color ?? "#fbbf24"), a.setAttribute("stroke-width", String(r.linewidth ?? 1.5)), a.setAttribute("stroke-linejoin", "round"), a.setAttribute("stroke-linecap", "round"), r.opacity != null && a.setAttribute("opacity", String(r.opacity));
      const l = di(r.linestyle);
      if (l && a.setAttribute("stroke-dasharray", l), i.appendChild(a), r.marker)
        for (const c of t.coords) {
          const f = this._proj(c);
          this._inView(f) && i.appendChild(co(
            n,
            f,
            r.markerSize ?? 4,
            r.markerColor ?? r.color ?? "#fbbf24",
            r.marker
          ));
        }
      return;
    }
    if (t.kind === "scatter") {
      const { lons: o, lats: s } = t, a = Math.min(o.length, s.length), l = r.values && r.cmap ? Xt(r.cmap) : null;
      let c = r.vmin, f = r.vmax;
      l && (c == null || f == null) && (c = Math.min(...r.values), f = Math.max(...r.values));
      const h = f - c || 1;
      for (let u = 0; u < a; u++) {
        const d = this._proj([o[u], s[u]]);
        if (!this._inView(d)) continue;
        const p = l ? `rgb(${l(Math.max(0, Math.min(1, (r.values[u] - c) / h))).join(",")})` : Array.isArray(r.color) ? r.color[u] : r.color ?? "#fbbf24", g = Array.isArray(r.sizes) ? r.sizes[u] : r.size ?? 5, m = co(n, d, g, p, r.marker || "o");
        r.alpha != null && m.setAttribute("opacity", String(r.alpha)), r.edgeColor && m.setAttribute("stroke", r.edgeColor), r.edgeWidth != null && m.setAttribute("stroke-width", String(r.edgeWidth)), i.appendChild(m);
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
      const s = di(r.linestyle);
      s && o.setAttribute("stroke-dasharray", s), i.appendChild(o);
      return;
    }
    t.kind === "barbs" && (t.layer || (t.layer = new of(t.lons, t.lats, t.u, t.v, r)), t.layer.render(i, (o) => this._proj(o), this._w));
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
    let l, c, f;
    !Array.isArray(t) && t.frames ? (c = t.lons, f = t.lats, l = t.frames) : l = t;
    let h = 0, u = !1, d = null;
    const p = (E) => {
      const M = l[E], S = c ?? M.lons, x = f ?? M.lats;
      this.clear(i), this[i](S, x, M.field, s), a == null || a(E, M);
    }, g = () => {
      p(h), h = (h + 1) % l.length, !o && h === 0 && b();
    }, m = () => {
      u || (u = !0, g(), d = setInterval(g, r));
    }, b = () => {
      u = !1, clearInterval(d);
    }, v = () => {
      b(), h = 0, this.clear(i);
    }, w = (E) => {
      h = Math.max(0, Math.min(l.length - 1, E)), p(h);
    };
    m();
    const y = { play: m, pause: b, stop: v, seek: w, get frame() {
      return h;
    } };
    return this._activeAnims.push(y), y;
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
    this._path = yn().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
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
    ), this._path = yn().projection(this._proj), this._redrawAll(), this;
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
    const t = Math.min(this._w, ao), n = Math.round(t * (this._h / this._w)), i = this._w / t, r = this._h / n, o = document.createElement("canvas");
    o.width = t, o.height = n;
    const s = o.getContext("2d"), a = s.createImageData(t, n), l = a.data, c = this._bgImageData.width, f = this._bgImageData.height, h = this._bgImageData.data;
    for (let u = 0; u < n; u++)
      for (let d = 0; d < t; d++) {
        const p = (d + 0.5) * i, g = (u + 0.5) * r;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [M, S] = this._proj.translate(), x = this._proj.scale(), F = p - M, k = g - S;
          if (F * F + k * k > x * x) continue;
        }
        const m = this._proj.invert([p, g]);
        if (!m) continue;
        const [b, v] = m;
        if (!isFinite(b) || !isFinite(v)) continue;
        const w = this._proj([b, v]);
        if (w && (Math.abs(w[0] - p) > 1 || Math.abs(w[1] - g) > 1)) continue;
        const y = Math.round((b + 180) / 360 * (c - 1)), E = Math.round((90 - v) / 180 * (f - 1));
        if (y >= 0 && y < c && E >= 0 && E < f) {
          const M = (E * c + y) * 4, S = (u * t + d) * 4;
          l[S] = h[M], l[S + 1] = h[M + 1], l[S + 2] = h[M + 2], l[S + 3] = 255;
        }
      }
    s.putImageData(a, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(o, 0, 0, this._w, this._h);
  }
  _redrawAll() {
    this._path = yn().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path(Jr()())), this._ctx.clearRect(0, 0, this._w, this._h), this._bgImageData && this._layers.length === 0 && this._drawBackgroundOnly();
    for (const t of this._layers)
      if (t.type === "pcolormesh") {
        const { lons: n, lats: i, field: r, opts: o } = t, s = ui(n, i, r, o.vmin ?? null, o.vmax ?? null);
        this._rasterize(
          s,
          n,
          i,
          Xt(o.cmap ?? "viridis"),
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
      smoothFactor: f = 4,
      chaikin: h = 2
    } = r, u = Xt(o), d = Pn(t, n, i, {
      levels: a,
      vmin: l,
      vmax: c,
      smoothFactor: f,
      chaikin: h
    }), { rings: p, thresholds: g, nanMask: m, nlon: b, nlat: v, cyclic: w, toLonLat: y } = d, E = g.length + 1, M = this._NS, S = document.createElementNS(M, "g"), x = Math.max(100, this._w * 0.25), F = (R) => {
      let I = "", O = !1, L = null;
      for (let Q = 0; Q < R.length; Q++) {
        const [it, X] = y(R[Q][0], R[Q][1]), B = this._proj([it, X]);
        if (!B || !isFinite(B[0]) || !isFinite(B[1])) {
          O = !1, L = null;
          continue;
        }
        if (O && L) {
          const st = B[0] - L[0], pt = B[1] - L[1];
          st * st + pt * pt > x * x && (I += "Z", O = !1);
        }
        O ? I += `L${B[0].toFixed(2)},${B[1].toFixed(2)}` : (I += `M${B[0].toFixed(2)},${B[1].toFixed(2)}`, O = !0), L = B;
      }
      return O && (I += "Z"), I;
    }, k = Math.min(t[0], t[t.length - 1]), G = Math.max(t[0], t[t.length - 1]), A = Math.min(n[0], n[n.length - 1]), C = Math.max(n[0], n[n.length - 1]), _ = w || G - k >= 359.5 && C - A >= 179 ? { type: "Sphere" } : { type: "Polygon", coordinates: [[
      [k, C],
      [G, C],
      [G, A],
      [k, A],
      [k, C]
    ]] }, j = document.createElementNS(M, "path");
    j.setAttribute("d", this._path(_)), j.setAttribute("fill", `rgb(${u(0).join(",")})`), S.appendChild(j), p.forEach((R, I) => {
      let O = "";
      for (const Q of R.polygons) O += F(Q);
      if (!O) return;
      const L = document.createElementNS(M, "path");
      L.setAttribute("d", O), L.setAttribute("fill", `rgb(${u((I + 1) / E).join(",")})`), L.setAttribute("fill-rule", "evenodd"), S.appendChild(L);
    }), S.setAttribute("opacity", String(Math.max(0, Math.min(1, s))));
    let N = !1;
    for (let R = 0; R < m.length; R++) if (m[R]) {
      N = !0;
      break;
    }
    if (N) {
      const R = document.createElementNS(M, "defs"), I = document.createElementNS(M, "mask"), O = `tp-nan-${++this._nextId}`;
      I.setAttribute("id", O);
      const L = document.createElementNS(M, "path");
      L.setAttribute("d", this._path(_)), L.setAttribute("fill", "#fff"), I.appendChild(L);
      const Q = (X) => X * (d.wNlon - 1) / (b - 1), it = (X) => X * (d.wNlat - 1) / (v - 1);
      for (let X = 0; X < v - 1; X++)
        for (let B = 0; B < b - 1; B++) {
          if (!m[X * b + B]) continue;
          const [st, pt] = y(Q(B), it(X)), [Ct, at] = y(Q(B + 1), it(X + 1)), Nt = document.createElementNS(M, "path");
          Nt.setAttribute("d", this._path({ type: "Polygon", coordinates: [[
            [st, pt],
            [Ct, pt],
            [Ct, at],
            [st, at],
            [st, pt]
          ]] })), Nt.setAttribute("fill", "#000"), I.appendChild(Nt);
        }
      R.appendChild(I), S.appendChild(R), S.setAttribute("mask", `url(#${O})`);
    }
    return S;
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
      vmax: f = null,
      linewidth: h = 1.2,
      smoothFactor: u = 4,
      chaikin: d = 2
    } = r, p = Pn(t, n, i, {
      levels: o,
      vmin: c,
      vmax: f,
      smoothFactor: u,
      chaikin: d
    }), { rawRings: g, minV: m, range: b, toLonLat: v } = p, w = s ? Xt(s) : null, y = this._NS, E = document.createElementNS(y, "g");
    E.setAttribute("opacity", String(l));
    const M = Math.max(100, this._w * 0.25);
    for (const S of g) {
      const x = Math.max(0, Math.min(1, (S.value - m) / b)), F = w ? `rgb(${w(x).join(",")})` : a;
      for (const k of S.polygons)
        for (const G of vo(k, p.wNlon, p.wNlat)) {
          const A = [];
          let C = [v(G[0][0], G[0][1])];
          for (let T = 0; T < G.length - 1; T++) {
            const _ = v(G[T][0], G[T][1]), j = v(G[T + 1][0], G[T + 1][1]), N = this._proj(_), R = this._proj(j);
            let I = !1;
            if (N && R && isFinite(N[0]) && isFinite(N[1]) && isFinite(R[0]) && isFinite(R[1])) {
              const O = N[0] - R[0], L = N[1] - R[1];
              O * O + L * L > M * M && (I = !0);
            } else
              I = !0;
            I ? (A.push(C), C = [j]) : C.push(j);
          }
          C.length > 0 && A.push(C);
          for (const T of A) {
            if (T.length < 2) continue;
            const _ = d > 0 ? Vi(T, d).map(([N, R]) => [N, R]) : T, j = document.createElementNS(y, "path");
            j.setAttribute("d", this._path({ type: "LineString", coordinates: _ })), j.setAttribute("fill", "none"), j.setAttribute("stroke", F), j.setAttribute("stroke-width", String(h)), E.appendChild(j);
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
  _rasterize(t, n, i, r, o, s) {
    const { get: a, nlon: l, nlat: c, minV: f, maxV: h } = t, u = h - f || 1, d = Math.round(Math.max(0, Math.min(1, o)) * 255), p = Math.min(this._w, ao), g = Math.round(p * (this._h / this._w)), m = this._w / p, b = this._h / g, v = document.createElement("canvas");
    v.width = p, v.height = g;
    const w = v.getContext("2d"), y = w.createImageData(p, g), E = y.data;
    for (let M = 0; M < g; M++)
      for (let S = 0; S < p; S++) {
        const x = (S + 0.5) * m, F = (M + 0.5) * b;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [pt, Ct] = this._proj.translate(), at = this._proj.scale(), Nt = x - pt, mt = F - Ct;
          if (Nt * Nt + mt * mt > at * at) continue;
        }
        const k = this._proj.invert([x, F]);
        if (!k) continue;
        const [G, A] = k;
        if (!isFinite(G) || !isFinite(A)) continue;
        const C = this._proj([G, A]);
        if (C && (Math.abs(C[0] - x) > 1 || Math.abs(C[1] - F) > 1)) continue;
        const T = this._bgImageData ? this._bgImageData.width : 0, _ = this._bgImageData ? this._bgImageData.height : 0, j = this._bgImageData ? this._bgImageData.data : null;
        let N = 15, R = 23, I = 42;
        if (j) {
          const pt = Math.round((G + 180) / 360 * (T - 1)), Ct = Math.round((90 - A) / 180 * (_ - 1));
          if (pt >= 0 && pt < T && Ct >= 0 && Ct < _) {
            const at = (Ct * T + pt) * 4;
            N = j[at], R = j[at + 1], I = j[at + 2];
          }
        }
        const O = (M * p + S) * 4, L = hi(G, A, n, i, a, l, c);
        if (isNaN(L)) {
          E[O] = N, E[O + 1] = R, E[O + 2] = I, E[O + 3] = j ? 255 : 0;
          continue;
        }
        let Q = (L - f) / u;
        s != null && s > 1 && (Q = Math.floor(Q * s) / s);
        const [it, X, B] = r(Math.max(0, Math.min(1, Q))), st = d / 255;
        E[O] = Math.round(it * st + N * (1 - st)), E[O + 1] = Math.round(X * st + R * (1 - st)), E[O + 2] = Math.round(B * st + I * (1 - st)), E[O + 3] = j ? 255 : d;
      }
    w.putImageData(y, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(v, 0, 0, this._w, this._h);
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
      const [v, w] = this._proj.translate(), y = this._proj.scale(), E = i - v, M = r - w;
      if (E * E + M * M > y * y) {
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
    const c = this._fieldData, f = hi(s, a, c.lons, c.lats, c.get, c.nlon, c.nlat);
    if (isNaN(f)) {
      this._tip.style.display = "none";
      return;
    }
    const h = Math.abs(c.maxV - c.minV) < 2 ? 3 : 2, u = f.toFixed(h) + (c.units ? ` ${c.units}` : ""), d = c.name ? `${c.name}: ${u}` : u;
    this._tip.textContent = `${d}
Lat ${a.toFixed(2)}°  Lon ${s.toFixed(2)}°`, this._tip.style.display = "block";
    let p = i + 14, g = r - 8;
    const m = this._tip.offsetWidth, b = this._tip.offsetHeight;
    p + m > this._w && (p = i - m - 8), g + b > this._h && (g = r - b), g < 0 && (g = 4), this._tip.style.left = `${p}px`, this._tip.style.top = `${g}px`;
  }
}
function hi(e, t, n, i, r, o, s) {
  const a = (e - n[0]) / (n[o - 1] - n[0]), l = (t - i[0]) / (i[s - 1] - i[0]);
  if (a < 0 || a > 1 || l < 0 || l > 1) return NaN;
  const c = a * (o - 1), f = l * (s - 1), h = Math.max(0, Math.floor(c)), u = Math.min(h + 1, o - 1), d = Math.max(0, Math.floor(f)), p = Math.min(d + 1, s - 1), g = c - h, m = f - d, b = r(d, h), v = r(d, u), w = r(p, h), y = r(p, u);
  return isNaN(b) || isNaN(v) || isNaN(w) || isNaN(y) ? NaN : b * (1 - g) * (1 - m) + v * g * (1 - m) + w * (1 - g) * m + y * g * m;
}
function ui(e, t, n, i, r) {
  const o = e.length, s = t.length, l = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array) && !(n[0] instanceof Float64Array) ? (h, u) => n[h * o + u] : (h, u) => n[h][u];
  let c = i, f = r;
  if (c == null || f == null) {
    c = 1 / 0, f = -1 / 0;
    for (let h = 0; h < s; h++)
      for (let u = 0; u < o; u++) {
        const d = l(h, u);
        isNaN(d) || (d < c && (c = d), d > f && (f = d));
      }
  }
  return { get: l, nlon: o, nlat: s, minV: c ?? 0, maxV: f ?? 1 };
}
function En(e, t, n) {
  const i = [], r = Math.floor((t - e) / n + 1e-9);
  for (let o = 0; o <= r; o++) i.push(e + o * n);
  return i[i.length - 1] < t - 1e-9 && i.push(t), i;
}
function di(e) {
  return !e || e === "-" || e === "solid" ? null : {
    "--": "6,4",
    dashed: "6,4",
    ":": "1,3",
    dotted: "1,3",
    "-.": "6,3,1,3",
    dashdot: "6,3,1,3"
  }[e] ?? e;
}
function ff(e, t) {
  let n = ((e + 180) % 360 + 360) % 360 - 180;
  return Math.abs(n) < 1e-9 || Math.abs(Math.abs(n) - 180) < 1e-9 ? `${Wn(Math.abs(n), t)}` : `${Wn(Math.abs(n), t)}${n > 0 ? "E" : "W"}`;
}
function hf(e, t) {
  return Math.abs(e) < 1e-9 ? `${Wn(0, t)}` : `${Wn(Math.abs(e), t)}${e > 0 ? "N" : "S"}`;
}
function Wn(e, t) {
  if (!t) return `${Math.round(e * 100) / 100}°`;
  const n = Math.floor(e), i = (e - n) * 60, r = Math.floor(i), o = Math.round((i - r) * 60);
  return o === 0 && r === 0 ? `${n}°` : o === 0 ? `${n}°${r}′` : `${n}°${r}′${o}″`;
}
function uf(e, t) {
  if (e.length < 2) return e;
  const n = [e[0]];
  for (let i = 1; i < e.length; i++) {
    const r = Cc(e[i - 1], e[i]), o = Tc(e[i - 1], e[i]) / Math.PI, s = Math.max(2, Math.ceil(t * o));
    for (let a = 1; a <= s; a++) n.push(r(a / s));
  }
  return n;
}
function co(e, t, n, i, r) {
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
    for (let f = 0; f < 10; f++) {
      const h = f % 2 === 0 ? n : n * 0.42, u = -Math.PI / 2 + f * Math.PI / 5;
      l.push(`${o + h * Math.cos(u)},${s + h * Math.sin(u)}`);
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
const df = 1145851988, pf = 1179406420;
async function Sf(e) {
  const t = await bs(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  if (i += 4, r !== df)
    throw new Error(`unpackField: unexpected magic 0x${r.toString(16)} (expected TPLD)`);
  const a = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const l = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const c = new Float32Array(t.slice(i, i + s * o * 4));
  i += s * o * 4;
  const f = n.getUint32(i, !0);
  i += 4;
  const h = JSON.parse(Oi(new Uint8Array(t, i, f)));
  return { lons: a, lats: l, field: c, nlon: o, nlat: s, ...h };
}
async function xf(e) {
  const t = await bs(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  i += 4;
  const a = n.getUint32(i, !0);
  if (i += 4, r !== pf)
    throw new Error(`unpackFrames: unexpected magic 0x${r.toString(16)} (expected TPLF)`);
  const l = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const c = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const f = n.getUint32(i, !0);
  i += 4;
  const h = new Uint8Array(t, i, f), u = [];
  let d = 0;
  for (let w = 0; w < a; w++) {
    const y = h[d] | h[d + 1] << 8;
    d += 2, u.push(Oi(h.slice(d, d + y))), d += y;
  }
  i += f;
  const p = s * o, g = new Float32Array(t.slice(i, i + a * p * 4));
  i += a * p * 4;
  const m = n.getUint32(i, !0);
  i += 4;
  const b = JSON.parse(Oi(new Uint8Array(t, i, m))), v = Array.from({ length: a }, (w, y) => ({
    field: g.subarray(y * p, (y + 1) * p),
    coord_value: u[y],
    frame: y
  }));
  return { lons: l, lats: c, nlon: o, nlat: s, frames: v, ...b };
}
async function bs(e) {
  const t = typeof e == "string" ? (() => {
    const r = atob(e), o = new Uint8Array(r.length);
    for (let s = 0; s < r.length; s++) o[s] = r.charCodeAt(s);
    return o;
  })() : new Uint8Array(e.buffer ?? e), n = new DecompressionStream("gzip"), i = n.writable.getWriter();
  return i.write(t), i.close(), new Response(n.readable).arrayBuffer();
}
const Oi = (e) => new TextDecoder().decode(e);
async function Mf(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const y = await fetch(e);
    if (!y.ok) throw new Error(`unpackGeoTiff: HTTP ${y.status} fetching ${e}`);
    i = await y.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const o = await (await n(i)).getImage(), s = o.getWidth(), a = o.getHeight(), [l, c, f, h] = o.getBoundingBox(), d = (await o.readRasters({ interleave: !1 }))[0], p = o.getGDALNoData(), g = (f - l) / s, m = (h - c) / a, b = Array.from({ length: s }, (y, E) => l + (E + 0.5) * g), v = Array.from({ length: a }, (y, E) => h - (E + 0.5) * m), w = new Float32Array(a * s);
  for (let y = 0; y < w.length; y++) {
    const E = d[y];
    w[y] = p !== null && E === p ? NaN : E;
  }
  return {
    lons: b,
    lats: v,
    field: w,
    nlon: s,
    nlat: a,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
function _f(e) {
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
const mf = {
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
class kf {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...mf, ...n }, this._build(), this.update(n);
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
          const f = a + c * (l - a), h = Math.sign(f), u = Math.abs(f);
          return h * o * (Math.pow(10, u) - 1);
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
    const f = Xt(r), h = this._makeScale(o, s), u = this._canvas.getContext("2d"), d = this._canvas.width, p = this._canvas.height;
    u.clearRect(0, 0, d, p);
    const g = c !== "vertical", m = g ? d : p;
    for (let y = 0; y < m; y++) {
      const E = y / (m - 1), M = g ? E : 1 - E;
      h.inv(M);
      const [S, x, F] = f(M);
      u.fillStyle = `rgb(${S},${x},${F})`, g ? u.fillRect(y, 0, 1, p) : u.fillRect(0, y, d, 1);
    }
    this._ticksEl.replaceChildren();
    const b = Math.abs(s - o) < 2 ? 2 : 1, v = Array.isArray(l) ? l : null, w = v ? v.length : typeof l == "number" ? l : 5;
    for (let y = 0; y < w; y++) {
      const E = v ? v[y] : h.inv(y / (w - 1)), M = document.createElement("span");
      M.textContent = this._opts.format ? this._opts.format(E) : E.toFixed(b), this._ticksEl.appendChild(M);
    }
    this._labelEl.textContent = a, this._labelEl.style.display = a ? "block" : "none";
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
export {
  of as BarbLayer,
  kf as Colorbar,
  yf as ColormapGroups,
  ii as Colormaps,
  cc as ContourLayer,
  mi as FEATURE_URLS,
  wf as Features,
  oc as FieldLayer,
  Ef as GeoMap,
  vf as GeoSphere,
  cf as PROJECTION_NAMES,
  nf as QuiverLayer,
  pc as featureUrl,
  _f as fieldExtent,
  Xt as resolveColormap,
  Sf as unpackField,
  xf as unpackFrames,
  Mf as unpackGeoTiff
};
