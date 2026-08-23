var $n = (e) => {
  throw TypeError(e);
};
var on = (e, t, n) => t.has(e) || $n("Cannot " + n);
var P = (e, t, n) => (on(e, t, "read from private field"), n ? n.call(e) : t.get(e)), It = (e, t, n) => t.has(e) ? $n("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ht = (e, t, n, i) => (on(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), le = (e, t, n) => (on(e, t, "access private method"), n);
import * as L from "three";
import { Controls as Da, Vector3 as nt, MOUSE as ie, TOUCH as $t, Quaternion as ti, Spherical as ei, Vector2 as Et, Ray as Oa, Plane as Aa, MathUtils as $i, InstancedBufferGeometry as Ha, Float32BufferAttribute as ni, InstancedInterleavedBuffer as vn, InterleavedBufferAttribute as te, WireframeGeometry as Ja, Box3 as Wn, Sphere as ta, ShaderMaterial as Za, ShaderLib as Je, UniformsUtils as ea, UniformsLib as Ze, Mesh as Ya, Vector4 as ve, Line3 as za, Matrix4 as Wa } from "three";
const ii = { type: "change" }, Vn = { type: "start" }, na = { type: "end" }, Fe = new Oa(), ai = new Aa(), Va = Math.cos(70 * $i.DEG2RAD), et = new nt(), mt = 2 * Math.PI, K = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, cn = 1e-6;
class La extends Da {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = K.NONE, this.target = new nt(), this.cursor = new nt(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: ie.ROTATE, MIDDLE: ie.DOLLY, RIGHT: ie.PAN }, this.touches = { ONE: $t.ROTATE, TWO: $t.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new nt(), this._lastQuaternion = new ti(), this._lastTargetPosition = new nt(), this._quat = new ti().setFromUnitVectors(t.up, new nt(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new ei(), this._sphericalDelta = new ei(), this._scale = 1, this._panOffset = new nt(), this._rotateStart = new Et(), this._rotateEnd = new Et(), this._rotateDelta = new Et(), this._panStart = new Et(), this._panEnd = new Et(), this._panDelta = new Et(), this._dollyStart = new Et(), this._dollyEnd = new Et(), this._dollyDelta = new Et(), this._dollyDirection = new nt(), this._mouse = new Et(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = qa.bind(this), this._onPointerDown = Ka.bind(this), this._onPointerUp = Ba.bind(this), this._onContextMenu = ir.bind(this), this._onMouseWheel = $a.bind(this), this._onKeyDown = tr.bind(this), this._onTouchStart = er.bind(this), this._onTouchMove = nr.bind(this), this._onMouseDown = Qa.bind(this), this._onMouseMove = Xa.bind(this), this._interceptControlDown = ar.bind(this), this._interceptControlUp = rr.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(ii), this.update(), this.state = K.NONE;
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
    et.copy(n).sub(this.target), et.applyQuaternion(this._quat), this._spherical.setFromVector3(et), this.autoRotate && this.state === K.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, a = this.maxAzimuthAngle;
    isFinite(i) && isFinite(a) && (i < -Math.PI ? i += mt : i > Math.PI && (i -= mt), a < -Math.PI ? a += mt : a > Math.PI && (a -= mt), i <= a ? this._spherical.theta = Math.max(i, Math.min(a, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + a) / 2 ? Math.max(i, this._spherical.theta) : Math.min(a, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let r = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const s = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), r = s != this._spherical.radius;
    }
    if (et.setFromSpherical(this._spherical), et.applyQuaternion(this._quatInverse), n.copy(this.target).add(et), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let s = null;
      if (this.object.isPerspectiveCamera) {
        const o = et.length();
        s = this._clampDistance(o * this._scale);
        const h = o - s;
        this.object.position.addScaledVector(this._dollyDirection, h), this.object.updateMatrixWorld(), r = !!h;
      } else if (this.object.isOrthographicCamera) {
        const o = new nt(this._mouse.x, this._mouse.y, 0);
        o.unproject(this.object);
        const h = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), r = h !== this.object.zoom;
        const c = new nt(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(o), this.object.updateMatrixWorld(), s = et.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      s !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position) : (Fe.origin.copy(this.object.position), Fe.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Fe.direction)) < Va ? this.object.lookAt(this.target) : (ai.setFromNormalAndCoplanarPoint(this.object.up, this.target), Fe.intersectPlane(ai, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const s = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), s !== this.object.zoom && (this.object.updateProjectionMatrix(), r = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, r || this._lastPosition.distanceToSquared(this.object.position) > cn || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > cn || this._lastTargetPosition.distanceToSquared(this.target) > cn ? (this.dispatchEvent(ii), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? mt / 60 * this.autoRotateSpeed * t : mt / 60 / 60 * this.autoRotateSpeed;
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
      const a = this.object.position;
      et.copy(a).sub(this.target);
      let r = et.length();
      r *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * r / i.clientHeight, this.object.matrix), this._panUp(2 * n * r / i.clientHeight, this.object.matrix);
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
    const i = this.domElement.getBoundingClientRect(), a = t - i.left, r = n - i.top, s = i.width, o = i.height;
    this._mouse.x = a / s * 2 - 1, this._mouse.y = -(r / o) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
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
    this._rotateLeft(mt * this._rotateDelta.x / n.clientHeight), this._rotateUp(mt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(mt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-mt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(mt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-mt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
        break;
    }
    n && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), a = 0.5 * (t.pageY + n.y);
      this._rotateStart.set(i, a);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), a = 0.5 * (t.pageY + n.y);
      this._panStart.set(i, a);
    }
  }
  _handleTouchStartDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, a = t.pageY - n.y, r = Math.sqrt(i * i + a * a);
    this._dollyStart.set(0, r);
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
      const i = this._getSecondPointerPosition(t), a = 0.5 * (t.pageX + i.x), r = 0.5 * (t.pageY + i.y);
      this._rotateEnd.set(a, r);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(mt * this._rotateDelta.x / n.clientHeight), this._rotateUp(mt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + n.x), a = 0.5 * (t.pageY + n.y);
      this._panEnd.set(i, a);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const n = this._getSecondPointerPosition(t), i = t.pageX - n.x, a = t.pageY - n.y, r = Math.sqrt(i * i + a * a);
    this._dollyEnd.set(0, r), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const s = (t.pageX + n.x) * 0.5, o = (t.pageY + n.y) * 0.5;
    this._updateZoomParameters(s, o);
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
    n === void 0 && (n = new Et(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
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
function Ka(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function qa(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Ba(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(na), this.state = K.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function Qa(e) {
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
    case ie.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = K.DOLLY;
      break;
    case ie.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = K.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = K.ROTATE;
      }
      break;
    case ie.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = K.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = K.PAN;
      }
      break;
    default:
      this.state = K.NONE;
  }
  this.state !== K.NONE && this.dispatchEvent(Vn);
}
function Xa(e) {
  switch (this.state) {
    case K.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case K.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case K.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function $a(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== K.NONE || (e.preventDefault(), this.dispatchEvent(Vn), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(na));
}
function tr(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function er(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case $t.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = K.TOUCH_ROTATE;
          break;
        case $t.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = K.TOUCH_PAN;
          break;
        default:
          this.state = K.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case $t.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = K.TOUCH_DOLLY_PAN;
          break;
        case $t.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = K.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = K.NONE;
      }
      break;
    default:
      this.state = K.NONE;
  }
  this.state !== K.NONE && this.dispatchEvent(Vn);
}
function nr(e) {
  switch (this._trackPointer(e), this.state) {
    case K.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case K.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case K.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case K.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = K.NONE;
  }
}
function ir(e) {
  this.enabled !== !1 && e.preventDefault();
}
function ar(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function rr(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const ri = new Wn(), _e = new nt();
class Ln extends Ha {
  /**
   * Constructs a new line segments geometry.
   */
  constructor() {
    super(), this.isLineSegmentsGeometry = !0, this.type = "LineSegmentsGeometry";
    const t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], n = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], i = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
    this.setIndex(i), this.setAttribute("position", new ni(t, 3)), this.setAttribute("uv", new ni(n, 2));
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
    const i = new vn(n, 6, 1);
    return this.setAttribute("instanceStart", new te(i, 3, 0)), this.setAttribute("instanceEnd", new te(i, 3, 3)), this.instanceCount = this.attributes.instanceStart.count, this.computeBoundingBox(), this.computeBoundingSphere(), this;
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
    const i = new vn(n, 6, 1);
    return this.setAttribute("instanceColorStart", new te(i, 3, 0)), this.setAttribute("instanceColorEnd", new te(i, 3, 3)), this;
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
    return this.fromWireframeGeometry(new Ja(t.geometry)), this;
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
    this.boundingBox === null && (this.boundingBox = new Wn());
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    t !== void 0 && n !== void 0 && (this.boundingBox.setFromBufferAttribute(t), ri.setFromBufferAttribute(n), this.boundingBox.union(ri));
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new ta()), this.boundingBox === null && this.computeBoundingBox();
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    if (t !== void 0 && n !== void 0) {
      const i = this.boundingSphere.center;
      this.boundingBox.getCenter(i);
      let a = 0;
      for (let r = 0, s = t.count; r < s; r++)
        _e.fromBufferAttribute(t, r), a = Math.max(a, i.distanceToSquared(_e)), _e.fromBufferAttribute(n, r), a = Math.max(a, i.distanceToSquared(_e));
      this.boundingSphere.radius = Math.sqrt(a), isNaN(this.boundingSphere.radius) && console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.", this);
    }
  }
  toJSON() {
  }
}
Ze.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new Et(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 }
  // todo FIX - maybe change to totalSize
};
Je.line = {
  uniforms: ea.merge([
    Ze.common,
    Ze.fog,
    Ze.line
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
class Kn extends Za {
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
      uniforms: ea.clone(Je.line.uniforms),
      vertexShader: Je.line.vertexShader,
      fragmentShader: Je.line.fragmentShader,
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
const ln = new ve(), si = new nt(), oi = new nt(), at = new ve(), rt = new ve(), Ft = new ve(), fn = new nt(), hn = new Wa(), st = new za(), ci = new nt(), je = new Wn(), Pe = new ta(), _t = new ve();
let jt, Lt;
function li(e, t, n) {
  return _t.set(0, 0, -t, 1).applyMatrix4(e.projectionMatrix), _t.multiplyScalar(1 / _t.w), _t.x = Lt / n.width, _t.y = Lt / n.height, _t.applyMatrix4(e.projectionMatrixInverse), _t.multiplyScalar(1 / _t.w), Math.abs(Math.max(_t.x, _t.y));
}
function sr(e, t) {
  const n = e.matrixWorld, i = e.geometry, a = i.attributes.instanceStart, r = i.attributes.instanceEnd, s = Math.min(i.instanceCount, a.count);
  for (let o = 0, h = s; o < h; o++) {
    st.start.fromBufferAttribute(a, o), st.end.fromBufferAttribute(r, o), st.applyMatrix4(n);
    const c = new nt(), l = new nt();
    jt.distanceSqToSegment(st.start, st.end, l, c), l.distanceTo(c) < Lt * 0.5 && t.push({
      point: l,
      pointOnLine: c,
      distance: jt.origin.distanceTo(l),
      object: e,
      face: null,
      faceIndex: o,
      uv: null,
      uv1: null
    });
  }
}
function or(e, t, n) {
  const i = t.projectionMatrix, r = e.material.resolution, s = e.matrixWorld, o = e.geometry, h = o.attributes.instanceStart, c = o.attributes.instanceEnd, l = Math.min(o.instanceCount, h.count), f = -t.near;
  jt.at(1, Ft), Ft.w = 1, Ft.applyMatrix4(t.matrixWorldInverse), Ft.applyMatrix4(i), Ft.multiplyScalar(1 / Ft.w), Ft.x *= r.x / 2, Ft.y *= r.y / 2, Ft.z = 0, fn.copy(Ft), hn.multiplyMatrices(t.matrixWorldInverse, s);
  for (let d = 0, p = l; d < p; d++) {
    if (at.fromBufferAttribute(h, d), rt.fromBufferAttribute(c, d), at.w = 1, rt.w = 1, at.applyMatrix4(hn), rt.applyMatrix4(hn), at.z > f && rt.z > f)
      continue;
    if (at.z > f) {
      const m = at.z - rt.z, y = (at.z - f) / m;
      at.lerp(rt, y);
    } else if (rt.z > f) {
      const m = rt.z - at.z, y = (rt.z - f) / m;
      rt.lerp(at, y);
    }
    at.applyMatrix4(i), rt.applyMatrix4(i), at.multiplyScalar(1 / at.w), rt.multiplyScalar(1 / rt.w), at.x *= r.x / 2, at.y *= r.y / 2, rt.x *= r.x / 2, rt.y *= r.y / 2, st.start.copy(at), st.start.z = 0, st.end.copy(rt), st.end.z = 0;
    const w = st.closestPointToPointParameter(fn, !0);
    st.at(w, ci);
    const g = $i.lerp(at.z, rt.z, w), b = g >= -1 && g <= 1, x = fn.distanceTo(ci) < Lt * 0.5;
    if (b && x) {
      st.start.fromBufferAttribute(h, d), st.end.fromBufferAttribute(c, d), st.start.applyMatrix4(s), st.end.applyMatrix4(s);
      const m = new nt(), y = new nt();
      jt.distanceSqToSegment(st.start, st.end, y, m), n.push({
        point: y,
        pointOnLine: m,
        distance: jt.origin.distanceTo(y),
        object: e,
        face: null,
        faceIndex: d,
        uv: null,
        uv1: null
      });
    }
  }
}
class ia extends Ya {
  /**
   * Constructs a new wide line.
   *
   * @param {LineSegmentsGeometry} [geometry] - The line geometry.
   * @param {LineMaterial} [material] - The line material.
   */
  constructor(t = new Ln(), n = new Kn({ color: Math.random() * 16777215 })) {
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
    const t = this.geometry, n = t.attributes.instanceStart, i = t.attributes.instanceEnd, a = new Float32Array(2 * n.count);
    for (let s = 0, o = 0, h = n.count; s < h; s++, o += 2)
      si.fromBufferAttribute(n, s), oi.fromBufferAttribute(i, s), a[o] = o === 0 ? 0 : a[o - 1], a[o + 1] = a[o] + si.distanceTo(oi);
    const r = new vn(a, 2, 1);
    return t.setAttribute("instanceDistanceStart", new te(r, 1, 0)), t.setAttribute("instanceDistanceEnd", new te(r, 1, 1)), this;
  }
  /**
   * Computes intersection points between a casted ray and this instance.
   *
   * @param {Raycaster} raycaster - The raycaster.
   * @param {Array<Object>} intersects - The target array that holds the intersection points.
   */
  raycast(t, n) {
    const i = this.material.worldUnits, a = t.camera;
    a === null && !i && console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');
    const r = t.params.Line2 !== void 0 && t.params.Line2.threshold || 0;
    jt = t.ray;
    const s = this.matrixWorld, o = this.geometry, h = this.material;
    Lt = h.linewidth + r, o.boundingSphere === null && o.computeBoundingSphere(), Pe.copy(o.boundingSphere).applyMatrix4(s);
    let c;
    if (i)
      c = Lt * 0.5;
    else {
      const f = Math.max(a.near, Pe.distanceToPoint(jt.origin));
      c = li(a, f, h.resolution);
    }
    if (Pe.radius += c, jt.intersectsSphere(Pe) === !1)
      return;
    o.boundingBox === null && o.computeBoundingBox(), je.copy(o.boundingBox).applyMatrix4(s);
    let l;
    if (i)
      l = Lt * 0.5;
    else {
      const f = Math.max(a.near, je.distanceToPoint(jt.origin));
      l = li(a, f, h.resolution);
    }
    je.expandByScalar(l), jt.intersectsBox(je) !== !1 && (i ? sr(this, n) : or(this, a, n));
  }
  onBeforeRender(t) {
    const n = this.material.uniforms;
    n && n.resolution && (t.getViewport(ln), this.material.uniforms.resolution.value.set(ln.z, ln.w));
  }
}
function R(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
  return n;
}
function T(e) {
  return (t) => {
    const n = Math.max(0, Math.min(1, t)) * 255, i = Math.floor(n), a = n - i, r = Math.min(i + 1, 255);
    return [
      Math.round(e[i * 3] * (1 - a) + e[r * 3] * a),
      Math.round(e[i * 3 + 1] * (1 - a) + e[r * 3 + 1] * a),
      Math.round(e[i * 3 + 2] * (1 - a) + e[r * 3 + 2] * a)
    ];
  };
}
const dn = {
  algae: T(R("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: T(R("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: T(R("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: T(R("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: T(R("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: T(R("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: T(R("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: T(R("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: T(R("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: T(R("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: T(R("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: T(R("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: T(R("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: T(R("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: T(R("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: T(R("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: T(R("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: T(R("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: T(R("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: T(R("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: T(R("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: T(R("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: T(R("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: T(R("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: T(R("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: T(R("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: T(R("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: T(R("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: T(R("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: T(R("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: T(R("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: T(R("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: T(R("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: T(R("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: T(R("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: T(R("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: T(R("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: T(R("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: T(R("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: T(R("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: T(R("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: T(R("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: T(R("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: T(R("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function ct(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function qn(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function aa(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function Ge() {
}
var be = 0.7, We = 1 / be, ae = "\\s*([+-]?\\d+)\\s*", ye = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Rt = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", cr = /^#([0-9a-f]{3,8})$/, lr = new RegExp(`^rgb\\(${ae},${ae},${ae}\\)$`), fr = new RegExp(`^rgb\\(${Rt},${Rt},${Rt}\\)$`), hr = new RegExp(`^rgba\\(${ae},${ae},${ae},${ye}\\)$`), dr = new RegExp(`^rgba\\(${Rt},${Rt},${Rt},${ye}\\)$`), ur = new RegExp(`^hsl\\(${ye},${Rt},${Rt}\\)$`), pr = new RegExp(`^hsla\\(${ye},${Rt},${Rt},${ye}\\)$`), fi = {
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
qn(Ge, Bn, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: hi,
  // Deprecated! Use color.formatHex.
  formatHex: hi,
  formatHex8: mr,
  formatHsl: gr,
  formatRgb: di,
  toString: di
});
function hi() {
  return this.rgb().formatHex();
}
function mr() {
  return this.rgb().formatHex8();
}
function gr() {
  return ra(this).formatHsl();
}
function di() {
  return this.rgb().formatRgb();
}
function Bn(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = cr.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? ui(t) : n === 3 ? new bt(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Ne(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Ne(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = lr.exec(e)) ? new bt(t[1], t[2], t[3], 1) : (t = fr.exec(e)) ? new bt(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = hr.exec(e)) ? Ne(t[1], t[2], t[3], t[4]) : (t = dr.exec(e)) ? Ne(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = ur.exec(e)) ? gi(t[1], t[2] / 100, t[3] / 100, 1) : (t = pr.exec(e)) ? gi(t[1], t[2] / 100, t[3] / 100, t[4]) : fi.hasOwnProperty(e) ? ui(fi[e]) : e === "transparent" ? new bt(NaN, NaN, NaN, 0) : null;
}
function ui(e) {
  return new bt(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Ne(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new bt(e, t, n, i);
}
function br(e) {
  return e instanceof Ge || (e = Bn(e)), e ? (e = e.rgb(), new bt(e.r, e.g, e.b, e.opacity)) : new bt();
}
function Ve(e, t, n, i) {
  return arguments.length === 1 ? br(e) : new bt(e, t, n, i ?? 1);
}
function bt(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
qn(bt, Ve, aa(Ge, {
  brighter(e) {
    return e = e == null ? We : Math.pow(We, e), new bt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? be : Math.pow(be, e), new bt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new bt(Kt(this.r), Kt(this.g), Kt(this.b), Le(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: pi,
  // Deprecated! Use color.formatHex.
  formatHex: pi,
  formatHex8: yr,
  formatRgb: mi,
  toString: mi
}));
function pi() {
  return `#${Vt(this.r)}${Vt(this.g)}${Vt(this.b)}`;
}
function yr() {
  return `#${Vt(this.r)}${Vt(this.g)}${Vt(this.b)}${Vt((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function mi() {
  const e = Le(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${Kt(this.r)}, ${Kt(this.g)}, ${Kt(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Le(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Kt(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Vt(e) {
  return e = Kt(e), (e < 16 ? "0" : "") + e.toString(16);
}
function gi(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new kt(e, t, n, i);
}
function ra(e) {
  if (e instanceof kt) return new kt(e.h, e.s, e.l, e.opacity);
  if (e instanceof Ge || (e = Bn(e)), !e) return new kt();
  if (e instanceof kt) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, a = Math.min(t, n, i), r = Math.max(t, n, i), s = NaN, o = r - a, h = (r + a) / 2;
  return o ? (t === r ? s = (n - i) / o + (n < i) * 6 : n === r ? s = (i - t) / o + 2 : s = (t - n) / o + 4, o /= h < 0.5 ? r + a : 2 - r - a, s *= 60) : o = h > 0 && h < 1 ? 0 : s, new kt(s, o, h, e.opacity);
}
function wr(e, t, n, i) {
  return arguments.length === 1 ? ra(e) : new kt(e, t, n, i ?? 1);
}
function kt(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
qn(kt, wr, aa(Ge, {
  brighter(e) {
    return e = e == null ? We : Math.pow(We, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? be : Math.pow(be, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, a = 2 * n - i;
    return new bt(
      un(e >= 240 ? e - 240 : e + 120, a, i),
      un(e, a, i),
      un(e < 120 ? e + 240 : e - 120, a, i),
      this.opacity
    );
  },
  clamp() {
    return new kt(bi(this.h), Re(this.s), Re(this.l), Le(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Le(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${bi(this.h)}, ${Re(this.s) * 100}%, ${Re(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function bi(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Re(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function un(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function Er(e, t, n, i, a) {
  var r = e * e, s = r * e;
  return ((1 - 3 * e + 3 * r - s) * t + (4 - 6 * r + 3 * s) * n + (1 + 3 * e + 3 * r - 3 * s) * i + s * a) / 6;
}
function xr(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), a = e[i], r = e[i + 1], s = i > 0 ? e[i - 1] : 2 * a - r, o = i < t - 1 ? e[i + 2] : 2 * r - a;
    return Er((n - i / t) * t, s, a, r, o);
  };
}
const sa = (e) => () => e;
function Sr(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function vr(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function Gr(e) {
  return (e = +e) == 1 ? oa : function(t, n) {
    return n - t ? vr(t, n, e) : sa(isNaN(t) ? n : t);
  };
}
function oa(e, t) {
  var n = t - e;
  return n ? Sr(e, n) : sa(isNaN(e) ? t : e);
}
(function e(t) {
  var n = Gr(t);
  function i(a, r) {
    var s = n((a = Ve(a)).r, (r = Ve(r)).r), o = n(a.g, r.g), h = n(a.b, r.b), c = oa(a.opacity, r.opacity);
    return function(l) {
      return a.r = s(l), a.g = o(l), a.b = h(l), a.opacity = c(l), a + "";
    };
  }
  return i.gamma = e, i;
})(1);
function Mr(e) {
  return function(t) {
    var n = t.length, i = new Array(n), a = new Array(n), r = new Array(n), s, o;
    for (s = 0; s < n; ++s)
      o = Ve(t[s]), i[s] = o.r || 0, a[s] = o.g || 0, r[s] = o.b || 0;
    return i = e(i), a = e(a), r = e(r), o.opacity = 1, function(h) {
      return o.r = i(h), o.g = a(h), o.b = r(h), o + "";
    };
  };
}
var kr = Mr(xr);
const Mt = (e) => kr(e[e.length - 1]);
var Fr = new Array(3).concat(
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
const yi = Mt(Fr);
var _r = new Array(3).concat(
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
const wi = Mt(_r);
var jr = new Array(3).concat(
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
const Ei = Mt(jr);
var Pr = new Array(3).concat(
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
const xi = Mt(Pr);
var Nr = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(ct);
const Rr = Mt(Nr);
var Tr = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(ct);
const Ir = Mt(Tr);
var Ur = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(ct);
const Cr = Mt(Ur);
var Dr = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(ct);
const Or = Mt(Dr);
var Ar = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(ct);
const Hr = Mt(Ar);
var Jr = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(ct);
const Zr = Mt(Jr);
var Yr = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(ct);
const zr = Mt(Yr);
var Wr = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(ct);
const Vr = Mt(Wr);
function an(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const Lr = an(ct("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var Kr = an(ct("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), qr = an(ct("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), Br = an(ct("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function ca(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function ot(e) {
  return (t) => ca(e(Math.max(0, Math.min(1, t))));
}
function Te(e) {
  return (t) => ca(e(1 - Math.max(0, Math.min(1, t))));
}
const pn = {
  // Perceptually uniform sequential
  viridis: ot(Lr),
  plasma: ot(Br),
  inferno: ot(qr),
  magma: ot(Kr),
  // Diverging — most useful for anomalies
  RdYlBu: ot(Ei),
  RdYlBu_r: Te(Ei),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: ot(wi),
  RdBu_r: Te(wi),
  BrBG: ot(yi),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: Te(yi),
  Spectral: ot(xi),
  Spectral_r: Te(xi),
  // Sequential multi-hue
  BuPu: ot(Rr),
  YlGnBu: ot(Or),
  // good for precip
  PuBuGn: ot(Cr),
  // good for SST
  OrRd: ot(Ir),
  YlOrRd: ot(Hr),
  Blues: ot(Zr),
  Greens: ot(zr),
  Greys: ot(Vr)
  // cloud cover, wind speed
}, jo = [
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
    if (pn[e]) return pn[e];
    if (dn[e]) return dn[e];
    const t = [...Object.keys(pn), ...Object.keys(dn)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
const fe = 1024, he = 512;
class Qr {
  constructor(t, n, i, a, r) {
    const {
      cmap: s = "viridis",
      alpha: o = 0.7,
      levels: h = null,
      // null = smooth (pcolormesh), integer = banded (contourf)
      vmin: c = null,
      vmax: l = null,
      zorder: f = 0
    } = a, d = Jt(s), p = Xr(t, n, i, { colorFn: d, alpha: o, levels: h, vmin: c, vmax: l }), u = r * (1.003 + f * 2e-3);
    this.mesh = new L.Mesh(
      new L.SphereGeometry(u, 72, 36),
      new L.MeshBasicMaterial({ map: p, transparent: !0, depthWrite: !1 })
    ), this._texture = p;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function Xr(e, t, n, { colorFn: i, alpha: a, levels: r, vmin: s, vmax: o }) {
  const h = e.length, c = t.length, f = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array || n[0] instanceof Float64Array) ? (S, v) => n[S * h + v] : (S, v) => n[S][v];
  let d = s, p = o;
  if (d == null || p == null) {
    d = 1 / 0, p = -1 / 0;
    for (let S = 0; S < c; S++)
      for (let v = 0; v < h; v++) {
        const M = f(S, v);
        !isNaN(M) && M < d && (d = M), !isNaN(M) && M > p && (p = M);
      }
  }
  const u = p - d || 1, w = t[c - 1] > t[0], g = document.createElement("canvas");
  g.width = fe, g.height = he;
  const b = g.getContext("2d"), x = b.createImageData(fe, he), m = x.data, y = Math.round(Math.max(0, Math.min(1, a)) * 255);
  for (let S = 0; S < he; S++)
    for (let v = 0; v < fe; v++) {
      const M = e[0] + v / fe * (e[h - 1] - e[0]), _ = w ? t[c - 1] - S / he * (t[c - 1] - t[0]) : t[0] - S / he * (t[0] - t[c - 1]), j = (M - e[0]) / (e[h - 1] - e[0]), k = w ? (_ - t[0]) / (t[c - 1] - t[0]) : (t[0] - _) / (t[0] - t[c - 1]), G = j * (h - 1), Z = k * (c - 1), I = Math.max(0, Math.floor(G)), N = Math.min(I + 1, h - 1), E = Math.max(0, Math.floor(Z)), F = Math.min(E + 1, c - 1), O = G - I, Y = Z - E, A = f(E, I), z = f(E, N), V = f(F, I), q = f(F, N), J = (S * fe + v) * 4;
      if (isNaN(A) || isNaN(z) || isNaN(V) || isNaN(q)) {
        m[J + 3] = 0;
        continue;
      }
      let B = (A * (1 - O) * (1 - Y) + z * O * (1 - Y) + V * (1 - O) * Y + q * O * Y - d) / u;
      r != null && r > 1 && (B = Math.floor(B * r) / r);
      const [$, ut, pt] = i(Math.max(0, Math.min(1, B)));
      m[J] = $, m[J + 1] = ut, m[J + 2] = pt, m[J + 3] = y;
    }
  return b.putImageData(x, 0, 0), new L.CanvasTexture(g);
}
function $r(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function ts(e, t) {
  let n, i;
  if (t === void 0)
    for (const a of e)
      a != null && (n === void 0 ? a >= a && (n = i = a) : (n > a && (n = a), i < a && (i = a)));
  else {
    let a = -1;
    for (let r of e)
      (r = t(r, ++a, e)) != null && (n === void 0 ? r >= r && (n = i = r) : (n > r && (n = r), i < r && (i = r)));
  }
  return [n, i];
}
class qt {
  constructor() {
    this._partials = new Float64Array(32), this._n = 0;
  }
  add(t) {
    const n = this._partials;
    let i = 0;
    for (let a = 0; a < this._n && a < 32; a++) {
      const r = n[a], s = t + r, o = Math.abs(t) < Math.abs(r) ? t - (s - r) : r - (s - t);
      o && (n[i++] = o), t = s;
    }
    return n[i] = t, this._n = i + 1, this;
  }
  valueOf() {
    const t = this._partials;
    let n = this._n, i, a, r, s = 0;
    if (n > 0) {
      for (s = t[--n]; n > 0 && (i = s, a = t[--n], s = i + a, r = a - (s - i), !r); )
        ;
      n > 0 && (r < 0 && t[n - 1] < 0 || r > 0 && t[n - 1] > 0) && (a = r * 2, i = s + a, a == i - s && (s = i));
    }
    return s;
  }
}
const es = Math.sqrt(50), ns = Math.sqrt(10), is = Math.sqrt(2);
function Ke(e, t, n) {
  const i = (t - e) / Math.max(0, n), a = Math.floor(Math.log10(i)), r = i / Math.pow(10, a), s = r >= es ? 10 : r >= ns ? 5 : r >= is ? 2 : 1;
  let o, h, c;
  return a < 0 ? (c = Math.pow(10, -a) / s, o = Math.round(e * c), h = Math.round(t * c), o / c < e && ++o, h / c > t && --h, c = -c) : (c = Math.pow(10, a) * s, o = Math.round(e / c), h = Math.round(t / c), o * c < e && ++o, h * c > t && --h), h < o && 0.5 <= n && n < 2 ? Ke(e, t, n * 2) : [o, h, c];
}
function as(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [a, r, s] = i ? Ke(t, e, n) : Ke(e, t, n);
  if (!(r >= a)) return [];
  const o = r - a + 1, h = new Array(o);
  if (i)
    if (s < 0) for (let c = 0; c < o; ++c) h[c] = (r - c) / -s;
    else for (let c = 0; c < o; ++c) h[c] = (r - c) * s;
  else if (s < 0) for (let c = 0; c < o; ++c) h[c] = (a + c) / -s;
  else for (let c = 0; c < o; ++c) h[c] = (a + c) * s;
  return h;
}
function rs(e, t, n) {
  return t = +t, e = +e, n = +n, Ke(e, t, n)[2];
}
function ss(e, t, n) {
  let i;
  for (; ; ) {
    const a = rs(e, t, n);
    if (a === i || a === 0 || !isFinite(a))
      return [e, t];
    a > 0 ? (e = Math.floor(e / a) * a, t = Math.ceil(t / a) * a) : a < 0 && (e = Math.ceil(e * a) / a, t = Math.floor(t * a) / a), i = a;
  }
}
function os(e) {
  return Math.max(1, Math.ceil(Math.log($r(e)) / Math.LN2) + 1);
}
function* cs(e) {
  for (const t of e)
    yield* t;
}
function la(e) {
  return Array.from(cs(e));
}
function ee(e, t, n) {
  e = +e, t = +t, n = (a = arguments.length) < 2 ? (t = e, e = 0, 1) : a < 3 ? 1 : +n;
  for (var i = -1, a = Math.max(0, Math.ceil((t - e) / n)) | 0, r = new Array(a); ++i < a; )
    r[i] = e + i * n;
  return r;
}
var ls = Array.prototype, fs = ls.slice;
function hs(e, t) {
  return e - t;
}
function ds(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const Si = (e) => () => e;
function us(e, t) {
  for (var n = -1, i = t.length, a; ++n < i; ) if (a = ps(e, t[n])) return a;
  return 0;
}
function ps(e, t) {
  for (var n = t[0], i = t[1], a = -1, r = 0, s = e.length, o = s - 1; r < s; o = r++) {
    var h = e[r], c = h[0], l = h[1], f = e[o], d = f[0], p = f[1];
    if (ms(h, f, t)) return 0;
    l > i != p > i && n < (d - c) * (i - l) / (p - l) + c && (a = -a);
  }
  return a;
}
function ms(e, t, n) {
  var i;
  return gs(e, t, n) && bs(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function gs(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function bs(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function ys() {
}
var Ut = [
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
function fa() {
  var e = 1, t = 1, n = os, i = h;
  function a(c) {
    var l = n(c);
    if (Array.isArray(l))
      l = l.slice().sort(hs);
    else {
      const f = ts(c, ws);
      for (l = as(...ss(f[0], f[1], l), l); l[l.length - 1] >= f[1]; ) l.pop();
      for (; l[1] < f[0]; ) l.shift();
    }
    return l.map((f) => r(c, f));
  }
  function r(c, l) {
    const f = l == null ? NaN : +l;
    if (isNaN(f)) throw new Error(`invalid value: ${l}`);
    var d = [], p = [];
    return s(c, f, function(u) {
      i(u, c, f), ds(u) > 0 ? d.push([u]) : p.push(u);
    }), p.forEach(function(u) {
      for (var w = 0, g = d.length, b; w < g; ++w)
        if (us((b = d[w])[0], u) !== -1) {
          b.push(u);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: l,
      coordinates: d
    };
  }
  function s(c, l, f) {
    var d = new Array(), p = new Array(), u, w, g, b, x, m;
    for (u = w = -1, b = Wt(c[0], l), Ut[b << 1].forEach(y); ++u < e - 1; )
      g = b, b = Wt(c[u + 1], l), Ut[g | b << 1].forEach(y);
    for (Ut[b << 0].forEach(y); ++w < t - 1; ) {
      for (u = -1, b = Wt(c[w * e + e], l), x = Wt(c[w * e], l), Ut[b << 1 | x << 2].forEach(y); ++u < e - 1; )
        g = b, b = Wt(c[w * e + e + u + 1], l), m = x, x = Wt(c[w * e + u + 1], l), Ut[g | b << 1 | x << 2 | m << 3].forEach(y);
      Ut[b | x << 3].forEach(y);
    }
    for (u = -1, x = c[w * e] >= l, Ut[x << 2].forEach(y); ++u < e - 1; )
      m = x, x = Wt(c[w * e + u + 1], l), Ut[x << 2 | m << 3].forEach(y);
    Ut[x << 3].forEach(y);
    function y(S) {
      var v = [S[0][0] + u, S[0][1] + w], M = [S[1][0] + u, S[1][1] + w], _ = o(v), j = o(M), k, G;
      (k = p[_]) ? (G = d[j]) ? (delete p[k.end], delete d[G.start], k === G ? (k.ring.push(M), f(k.ring)) : d[k.start] = p[G.end] = { start: k.start, end: G.end, ring: k.ring.concat(G.ring) }) : (delete p[k.end], k.ring.push(M), p[k.end = j] = k) : (k = d[j]) ? (G = p[_]) ? (delete d[k.start], delete p[G.end], k === G ? (k.ring.push(M), f(k.ring)) : d[G.start] = p[k.end] = { start: G.start, end: k.end, ring: G.ring.concat(k.ring) }) : (delete d[k.start], k.ring.unshift(v), d[k.start = _] = k) : d[_] = p[j] = { start: _, end: j, ring: [v, M] };
    }
  }
  function o(c) {
    return c[0] * 2 + c[1] * (e + 1) * 4;
  }
  function h(c, l, f) {
    c.forEach(function(d) {
      var p = d[0], u = d[1], w = p | 0, g = u | 0, b = mn(l[g * e + w]);
      p > 0 && p < e && w === p && (d[0] = vi(p, mn(l[g * e + w - 1]), b, f)), u > 0 && u < t && g === u && (d[1] = vi(u, mn(l[(g - 1) * e + w]), b, f));
    });
  }
  return a.contour = r, a.size = function(c) {
    if (!arguments.length) return [e, t];
    var l = Math.floor(c[0]), f = Math.floor(c[1]);
    if (!(l >= 0 && f >= 0)) throw new Error("invalid size");
    return e = l, t = f, a;
  }, a.thresholds = function(c) {
    return arguments.length ? (n = typeof c == "function" ? c : Array.isArray(c) ? Si(fs.call(c)) : Si(c), a) : n;
  }, a.smooth = function(c) {
    return arguments.length ? (i = c ? h : ys, a) : i === h;
  }, a;
}
function ws(e) {
  return isFinite(e) ? e : NaN;
}
function Wt(e, t) {
  return e == null ? !1 : +e >= t;
}
function mn(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function vi(e, t, n, i) {
  const a = i - t, r = n - t, s = isFinite(a) || isFinite(r) ? a / r : Math.sign(a) / Math.sign(r);
  return isNaN(s) ? e : e + s - 0.5;
}
class Es {
  constructor(t, n, i, a, r) {
    const {
      levels: s = 8,
      cmap: o = null,
      color: h = "#ffffff",
      alpha: c = 0.9,
      vmin: l = null,
      vmax: f = null,
      zorder: d = 1,
      smoothFactor: p = 4,
      // bilinear upsample before contouring (1 = off)
      chaikin: u = 2,
      // corner-cutting iterations on output rings (0 = off)
      linewidth: w = 1
      // px; > 1 renders as screen-space fat lines
    } = a;
    let g = t.length, b = n.length;
    const x = r * (1.006 + d * 1e-3);
    let m = vs(i, b, g);
    p > 1 && ({ field: m, nlat: b, nlon: g } = xs(m, b, g, p));
    let y = l, S = f;
    if (y == null || S == null) {
      y = 1 / 0, S = -1 / 0;
      for (let E = 0; E < m.length; E++)
        isNaN(m[E]) || (m[E] < y && (y = m[E]), m[E] > S && (S = m[E]));
    }
    const v = S - y || 1, M = Array.isArray(s) ? s : Array.from({ length: Math.max(0, s - 1) }, (E, F) => y + (F + 1) / s * v), j = fa().size([g, b]).thresholds(M)(m), k = o ? Jt(o) : null, G = n[n.length - 1] - n[0], Z = t[t.length - 1] - t[0], I = [], N = [];
    for (const E of j) {
      const F = (E.value - y) / v, [O, Y, A] = k ? k(Math.max(0, Math.min(1, F))) : Gs(h), z = O / 255, V = Y / 255, q = A / 255;
      for (const J of E.coordinates)
        for (const Q of J) {
          const B = u > 0 ? Ss(Q, u) : Q;
          for (let $ = 0; $ < B.length - 1; $++) {
            const [ut, pt] = B[$], [yt, lt] = B[$ + 1], it = 0.01;
            if (ut < it && yt < it || ut > g - 1 - it && yt > g - 1 - it || pt < it && lt < it || pt > b - 1 - it && lt > b - 1 - it)
              continue;
            const At = t[0] + ut / (g - 1) * Z, oe = n[0] + pt / (b - 1) * G, ce = t[0] + yt / (g - 1) * Z, ke = n[0] + lt / (b - 1) * G;
            Math.abs(ce - At) > 180 || (I.push(...Gi(oe, At, x), ...Gi(ke, ce, x)), N.push(z, V, q, z, V, q));
          }
        }
    }
    if (w > 1) {
      const E = new Ln().setPositions(I);
      E.setColors(N);
      const F = new Kn({
        vertexColors: !0,
        transparent: c < 1,
        opacity: c,
        linewidth: w,
        dashed: !1
      });
      F.resolution.set(
        typeof window < "u" && window.innerWidth || 800,
        typeof window < "u" && window.innerHeight || 600
      ), this.mesh = new ia(E, F), this.mesh.computeLineDistances(), this._geo = E, this._mat = F;
    } else {
      const E = new L.BufferGeometry();
      E.setAttribute("position", new L.Float32BufferAttribute(I, 3)), E.setAttribute("color", new L.Float32BufferAttribute(N, 3)), this.mesh = new L.LineSegments(
        E,
        new L.LineBasicMaterial({ vertexColors: !0, transparent: c < 1, opacity: c })
      ), this._geo = E, this._mat = this.mesh.material;
    }
  }
  dispose() {
    this._geo.dispose(), this._mat.dispose();
  }
}
function xs(e, t, n, i) {
  const a = (t - 1) * i + 1, r = (n - 1) * i + 1, s = new Float32Array(a * r);
  for (let o = 0; o < a; o++) {
    const h = o / i, c = Math.min(Math.floor(h), t - 2), l = h - c;
    for (let f = 0; f < r; f++) {
      const d = f / i, p = Math.min(Math.floor(d), n - 2), u = d - p;
      s[o * r + f] = e[c * n + p] * (1 - u) * (1 - l) + e[c * n + (p + 1)] * u * (1 - l) + e[(c + 1) * n + p] * (1 - u) * l + e[(c + 1) * n + (p + 1)] * u * l;
    }
  }
  return { field: s, nlat: a, nlon: r };
}
function Ss(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let a = 0; a < t; a++) {
    const r = [], s = n.length - 1;
    for (let o = 0; o < s; o++) {
      const [h, c] = n[o], [l, f] = n[o + 1];
      r.push([0.75 * h + 0.25 * l, 0.75 * c + 0.25 * f]), r.push([0.25 * h + 0.75 * l, 0.25 * c + 0.75 * f]);
    }
    i && r.push(r[0]), n = r;
  }
  return n;
}
function vs(e, t, n) {
  if (!Array.isArray(e[0]) && !(e[0] instanceof Float32Array) && !(e[0] instanceof Float64Array)) return e instanceof Float32Array ? e : new Float32Array(e);
  const a = new Float32Array(t * n);
  for (let r = 0; r < t; r++)
    for (let s = 0; s < n; s++)
      a[r * n + s] = e[r][s];
  return a;
}
function Gi(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), a = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(a),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(a)
  ];
}
function Gs(e) {
  const t = new L.Color(e);
  return [Math.round(t.r * 255), Math.round(t.g * 255), Math.round(t.b * 255)];
}
const Po = {
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers"
}, gn = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", ha = {
  coastlines: `${gn}/ne_110m_coastline.geojson`,
  borders: `${gn}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${gn}/ne_110m_rivers_lake_centerlines.geojson`
}, Ct = 100, Ms = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !0,
  autoRotateSpeed: 0.5
};
var ft, xt, ht, gt, Dt, xe, Se, zt, Gn, Mn;
class No {
  constructor(t, n = {}) {
    It(this, zt);
    It(this, ft);
    It(this, xt);
    It(this, ht);
    It(this, gt);
    It(this, Dt, []);
    // { id, type, layer }
    It(this, xe, []);
    It(this, Se, null);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    const a = { ...Ms, ...n };
    Ht(this, ht, new L.WebGLRenderer({ antialias: !0 })), P(this, ht).setPixelRatio(window.devicePixelRatio), P(this, ht).setSize(i.clientWidth, i.clientHeight), i.appendChild(P(this, ht).domElement), Ht(this, ft, new L.Scene()), P(this, ft).background = new L.Color(a.background), Ht(this, xt, new L.PerspectiveCamera(50, i.clientWidth / i.clientHeight, 0.1, 5e4)), P(this, xt).position.z = Ct * 2.5, P(this, ft).add(new L.AmbientLight(16777215, 0.85));
    const r = new L.DirectionalLight(16777215, 0.6);
    r.position.set(300, 200, 300), P(this, ft).add(r);
    let s = a.globeTexture, o = a.bumpTexture;
    a.earthSurface === "satellite" ? (s = "https://unpkg.com/three-globe/example/img/earth-night.jpg", o = "https://unpkg.com/three-globe/example/img/earth-topology.png") : a.earthSurface === "shaded_relief" || a.earthSurface === "stock" ? (s = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", o = "https://unpkg.com/three-globe/example/img/earth-topology.png") : a.earthSurface === "outline" || a.earthSurface === "none" ? (s = "#0f172a", o = "none") : a.earthSurface && (a.earthSurface.startsWith("http") || a.earthSurface.startsWith("/") || a.earthSurface.startsWith(".")) && (s = a.earthSurface);
    const h = new L.TextureLoader(), c = new L.SphereGeometry(Ct, 72, 36), l = {
      specular: new L.Color(2236962),
      shininess: 8
    };
    s && s.startsWith("#") ? l.color = new L.Color(s) : s && s !== "none" ? (l.map = h.load(s), o && o !== "none" && (l.bumpMap = h.load(o), l.bumpScale = 0.5)) : l.color = new L.Color("#0b0f19");
    const f = new L.MeshPhongMaterial(l);
    P(this, ft).add(new L.Mesh(c, f)), Ht(this, gt, new La(P(this, xt), P(this, ht).domElement)), P(this, gt).autoRotate = a.autoRotate, P(this, gt).autoRotateSpeed = a.autoRotateSpeed, P(this, gt).enableDamping = !0, P(this, gt).dampingFactor = 0.05, P(this, gt).minDistance = Ct * 1.15, P(this, gt).maxDistance = Ct * 6, new ResizeObserver(() => {
      var w;
      const p = i.clientWidth, u = i.clientHeight;
      P(this, xt).aspect = p / u, P(this, xt).updateProjectionMatrix(), P(this, ht).setSize(p, u);
      for (const g of P(this, xe))
        (w = g.material) != null && w.isLineMaterial && g.material.resolution.set(P(this, ht).domElement.width, P(this, ht).domElement.height);
    }).observe(i), le(this, zt, Gn).call(this);
  }
  // ── Camera ──────────────────────────────────────────────────────────────────
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    const a = (90 - t) * (Math.PI / 180), r = (n + 180) * (Math.PI / 180), s = Ct * i;
    return P(this, xt).position.set(
      -s * Math.sin(a) * Math.cos(r),
      s * Math.cos(a),
      s * Math.sin(a) * Math.sin(r)
    ), P(this, xt).lookAt(0, 0, 0), P(this, gt).update(), this;
  }
  setAutoRotate(t) {
    return P(this, gt).autoRotate = t, this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  /**
   * Smooth gradient field — equivalent to ax.pcolormesh() in cartopy.
   * lons: 1D array  [-180 … 180]
   * lats: 1D array  [90 … -90] or [-90 … 90]
   * field: 2D array field[j][i] or flat TypedArray (row-major, lat-major)
   */
  pcolormesh(t, n, i, a = {}) {
    return le(this, zt, Mn).call(this, "pcolormesh", t, n, i, { ...a, levels: null });
  }
  /**
   * Discrete banded contour fill — equivalent to ax.contourf() in cartopy.
   * Same signature as pcolormesh; options.levels controls number of bands (default 12).
   */
  contourf(t, n, i, a = {}) {
    const r = a.levels ?? 12;
    return le(this, zt, Mn).call(this, "contourf", t, n, i, { ...a, levels: r });
  }
  /**
   * Contour isolines — equivalent to ax.contour() in cartopy.
   * options.levels: number of levels or explicit threshold array (default 8)
   * options.cmap:   colormap for level colors (overrides options.color)
   * options.color:  single color for all lines (default '#ffffff')
   */
  contour(t, n, i, a = {}) {
    const r = new Es(t, n, i, a, Ct);
    P(this, ft).add(r.mesh);
    const s = `contour_${Date.now()}`;
    return P(this, Dt).push({ id: s, type: "contour", layer: r }), s;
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
      linewidth: a = 0.6,
      opacity: r = 0.7,
      altitude: s = 5e-3,
      url: o = null
    } = n, h = o ?? ha[t];
    return h ? (fetch(h).then((c) => c.json()).then((c) => {
      const l = ks(c, Ct * (1 + s));
      let f;
      if (a > 1) {
        const d = new Ln().setPositions(l), p = new Kn({
          color: new L.Color(i),
          transparent: r < 1,
          opacity: r,
          linewidth: a,
          // pixels (worldUnits: false)
          dashed: !1
        });
        p.resolution.set(P(this, ht).domElement.width, P(this, ht).domElement.height), f = new ia(d, p), f.computeLineDistances();
      } else {
        const d = new L.BufferGeometry();
        d.setAttribute("position", new L.Float32BufferAttribute(l, 3));
        const p = new L.LineBasicMaterial({
          color: i,
          opacity: r,
          transparent: r < 1,
          depthWrite: !1
        });
        f = new L.LineSegments(d, p);
      }
      f.renderOrder = 10, f.frustumCulled = !1, P(this, ft).add(f), P(this, xe).push(f);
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
      interval: a = 600,
      loop: r = !0,
      layerOptions: s = {},
      onFrame: o = null
    } = n;
    let h, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, h = t.frames) : h = t;
    let f = 0, d = !1, p = null;
    const u = (y) => {
      const S = h[y], v = c ?? S.lons, M = l ?? S.lats;
      this.clear(i), this[i](v, M, S.field, s), o == null || o(y, S);
    }, w = () => {
      u(f), f = (f + 1) % h.length, !r && f === 0 && b();
    }, g = () => {
      d || (d = !0, w(), p = setInterval(w, a));
    }, b = () => {
      d = !1, clearInterval(p);
    }, x = () => {
      b(), f = 0, this.clear(i);
    }, m = (y) => {
      f = Math.max(0, Math.min(h.length - 1, y)), u(f);
    };
    return g(), { play: g, pause: b, stop: x, seek: m, get frame() {
      return f;
    } };
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  /** Remove all layers of a given type ('pcolormesh', 'contourf', 'contour') or by id. */
  clear(t) {
    return Ht(this, Dt, P(this, Dt).filter(({ id: n, type: i, layer: a }) => n === t || i === t ? (P(this, ft).remove(a.mesh), a.dispose(), !1) : !0)), this;
  }
  clearAll() {
    for (const { layer: t } of P(this, Dt))
      P(this, ft).remove(t.mesh), t.dispose();
    return Ht(this, Dt, []), this;
  }
  dispose() {
    cancelAnimationFrame(P(this, Se)), this.clearAll(), P(this, ht).dispose();
  }
  // Expose for advanced Three.js usage
  get scene() {
    return P(this, ft);
  }
  get camera() {
    return P(this, xt);
  }
  get controls() {
    return P(this, gt);
  }
  get globeRadius() {
    return Ct;
  }
}
ft = new WeakMap(), xt = new WeakMap(), ht = new WeakMap(), gt = new WeakMap(), Dt = new WeakMap(), xe = new WeakMap(), Se = new WeakMap(), zt = new WeakSet(), Gn = function() {
  Ht(this, Se, requestAnimationFrame(() => le(this, zt, Gn).call(this))), P(this, gt).update(), P(this, ht).render(P(this, ft), P(this, xt));
}, Mn = function(t, n, i, a, r) {
  const s = new Qr(n, i, a, r, Ct);
  P(this, ft).add(s.mesh);
  const o = `${t}_${Date.now()}`;
  return P(this, Dt).push({ id: o, type: t, layer: s }), o;
};
function Mi(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), a = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(a),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(a)
  ];
}
function ks(e, t) {
  const n = [], i = (r) => {
    for (let s = 0; s < r.length - 1; s++) {
      const [o, h] = r[s], [c, l] = r[s + 1];
      n.push(...Mi(h, o, t)), n.push(...Mi(l, c, t));
    }
  }, a = (r) => {
    r && (r.type === "Polygon" ? r.coordinates.forEach(i) : r.type === "MultiPolygon" ? r.coordinates.forEach((s) => s.forEach(i)) : r.type === "LineString" ? i(r.coordinates) : r.type === "MultiLineString" && r.coordinates.forEach(i));
  };
  return e.type === "FeatureCollection" ? e.features.forEach((r) => a(r.geometry)) : e.type === "Feature" ? a(e.geometry) : a(e), n;
}
var U = 1e-6, C = Math.PI, tt = C / 2, ki = C / 4, wt = C * 2, dt = 180 / C, X = C / 180, W = Math.abs, Me = Math.atan, Yt = Math.atan2, H = Math.cos, Ie = Math.ceil, Fs = Math.exp, kn = Math.log, bn = Math.pow, D = Math.sin, Zt = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, Gt = Math.sqrt, da = Math.tan;
function _s(e) {
  return e > 1 ? 0 : e < -1 ? C : Math.acos(e);
}
function Tt(e) {
  return e > 1 ? tt : e < -1 ? -tt : Math.asin(e);
}
function vt() {
}
function qe(e, t) {
  e && _i.hasOwnProperty(e.type) && _i[e.type](e, t);
}
var Fi = {
  Feature: function(e, t) {
    qe(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, a = n.length; ++i < a; ) qe(n[i].geometry, t);
  }
}, _i = {
  Sphere: function(e, t) {
    t.sphere();
  },
  Point: function(e, t) {
    e = e.coordinates, t.point(e[0], e[1], e[2]);
  },
  MultiPoint: function(e, t) {
    for (var n = e.coordinates, i = -1, a = n.length; ++i < a; ) e = n[i], t.point(e[0], e[1], e[2]);
  },
  LineString: function(e, t) {
    Fn(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, a = n.length; ++i < a; ) Fn(n[i], t, 0);
  },
  Polygon: function(e, t) {
    ji(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, a = n.length; ++i < a; ) ji(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, a = n.length; ++i < a; ) qe(n[i], t);
  }
};
function Fn(e, t, n) {
  var i = -1, a = e.length - n, r;
  for (t.lineStart(); ++i < a; ) r = e[i], t.point(r[0], r[1], r[2]);
  t.lineEnd();
}
function ji(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) Fn(e[n], t, 1);
  t.polygonEnd();
}
function Xt(e, t) {
  e && Fi.hasOwnProperty(e.type) ? Fi[e.type](e, t) : qe(e, t);
}
function _n(e) {
  return [Yt(e[1], e[0]), Tt(e[2])];
}
function re(e) {
  var t = e[0], n = e[1], i = H(n);
  return [i * H(t), i * D(t), D(n)];
}
function Ue(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Be(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function yn(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function Ce(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function jn(e) {
  var t = Gt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function Pn(e, t) {
  function n(i, a) {
    return i = e(i, a), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, a) {
    return i = t.invert(i, a), i && e.invert(i[0], i[1]);
  }), n;
}
function Nn(e, t) {
  return W(e) > C && (e -= Math.round(e / wt) * wt), [e, t];
}
Nn.invert = Nn;
function ua(e, t, n) {
  return (e %= wt) ? t || n ? Pn(Ni(e), Ri(t, n)) : Ni(e) : t || n ? Ri(t, n) : Nn;
}
function Pi(e) {
  return function(t, n) {
    return t += e, W(t) > C && (t -= Math.round(t / wt) * wt), [t, n];
  };
}
function Ni(e) {
  var t = Pi(e);
  return t.invert = Pi(-e), t;
}
function Ri(e, t) {
  var n = H(e), i = D(e), a = H(t), r = D(t);
  function s(o, h) {
    var c = H(h), l = H(o) * c, f = D(o) * c, d = D(h), p = d * n + l * i;
    return [
      Yt(f * a - p * r, l * n - d * i),
      Tt(p * a + f * r)
    ];
  }
  return s.invert = function(o, h) {
    var c = H(h), l = H(o) * c, f = D(o) * c, d = D(h), p = d * a - f * r;
    return [
      Yt(f * a + d * r, l * n + p * i),
      Tt(p * n - l * i)
    ];
  }, s;
}
function js(e) {
  e = ua(e[0] * X, e[1] * X, e.length > 2 ? e[2] * X : 0);
  function t(n) {
    return n = e(n[0] * X, n[1] * X), n[0] *= dt, n[1] *= dt, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * X, n[1] * X), n[0] *= dt, n[1] *= dt, n;
  }, t;
}
function Ps(e, t, n, i, a, r) {
  if (n) {
    var s = H(t), o = D(t), h = i * n;
    a == null ? (a = t + i * wt, r = t - h / 2) : (a = Ti(s, a), r = Ti(s, r), (i > 0 ? a < r : a > r) && (a += i * wt));
    for (var c, l = a; i > 0 ? l > r : l < r; l -= h)
      c = _n([s, -o * H(l), -o * D(l)]), e.point(c[0], c[1]);
  }
}
function Ti(e, t) {
  t = re(t), t[0] -= e, jn(t);
  var n = _s(-t[1]);
  return ((-t[2] < 0 ? -n : n) + wt - U) % wt;
}
function pa() {
  var e = [], t;
  return {
    point: function(n, i, a) {
      t.push([n, i, a]);
    },
    lineStart: function() {
      e.push(t = []);
    },
    lineEnd: vt,
    rejoin: function() {
      e.length > 1 && e.push(e.pop().concat(e.shift()));
    },
    result: function() {
      var n = e;
      return e = [], t = null, n;
    }
  };
}
function Ye(e, t) {
  return W(e[0] - t[0]) < U && W(e[1] - t[1]) < U;
}
function De(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function ma(e, t, n, i, a) {
  var r = [], s = [], o, h;
  if (e.forEach(function(u) {
    if (!((w = u.length - 1) <= 0)) {
      var w, g = u[0], b = u[w], x;
      if (Ye(g, b)) {
        if (!g[2] && !b[2]) {
          for (a.lineStart(), o = 0; o < w; ++o) a.point((g = u[o])[0], g[1]);
          a.lineEnd();
          return;
        }
        b[0] += 2 * U;
      }
      r.push(x = new De(g, u, null, !0)), s.push(x.o = new De(g, null, x, !1)), r.push(x = new De(b, u, null, !1)), s.push(x.o = new De(b, null, x, !0));
    }
  }), !!r.length) {
    for (s.sort(t), Ii(r), Ii(s), o = 0, h = s.length; o < h; ++o)
      s[o].e = n = !n;
    for (var c = r[0], l, f; ; ) {
      for (var d = c, p = !0; d.v; ) if ((d = d.n) === c) return;
      l = d.z, a.lineStart();
      do {
        if (d.v = d.o.v = !0, d.e) {
          if (p)
            for (o = 0, h = l.length; o < h; ++o) a.point((f = l[o])[0], f[1]);
          else
            i(d.x, d.n.x, 1, a);
          d = d.n;
        } else {
          if (p)
            for (l = d.p.z, o = l.length - 1; o >= 0; --o) a.point((f = l[o])[0], f[1]);
          else
            i(d.x, d.p.x, -1, a);
          d = d.p;
        }
        d = d.o, l = d.z, p = !p;
      } while (!d.v);
      a.lineEnd();
    }
  }
}
function Ii(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], a; ++n < t; )
      i.n = a = e[n], a.p = i, i = a;
    i.n = a = e[0], a.p = i;
  }
}
function wn(e) {
  return W(e[0]) <= C ? e[0] : Zt(e[0]) * ((W(e[0]) + C) % wt - C);
}
function Ns(e, t) {
  var n = wn(t), i = t[1], a = D(i), r = [D(n), -H(n), 0], s = 0, o = 0, h = new qt();
  a === 1 ? i = tt + U : a === -1 && (i = -tt - U);
  for (var c = 0, l = e.length; c < l; ++c)
    if (d = (f = e[c]).length)
      for (var f, d, p = f[d - 1], u = wn(p), w = p[1] / 2 + ki, g = D(w), b = H(w), x = 0; x < d; ++x, u = y, g = v, b = M, p = m) {
        var m = f[x], y = wn(m), S = m[1] / 2 + ki, v = D(S), M = H(S), _ = y - u, j = _ >= 0 ? 1 : -1, k = j * _, G = k > C, Z = g * v;
        if (h.add(Yt(Z * j * D(k), b * M + Z * H(k))), s += G ? _ + j * wt : _, G ^ u >= n ^ y >= n) {
          var I = Be(re(p), re(m));
          jn(I);
          var N = Be(r, I);
          jn(N);
          var E = (G ^ _ >= 0 ? -1 : 1) * Tt(N[2]);
          (i > E || i === E && (I[0] || I[1])) && (o += G ^ _ >= 0 ? 1 : -1);
        }
      }
  return (s < -U || s < U && h < -1e-12) ^ o & 1;
}
function ga(e, t, n, i) {
  return function(a) {
    var r = t(a), s = pa(), o = t(s), h = !1, c, l, f, d = {
      point: p,
      lineStart: w,
      lineEnd: g,
      polygonStart: function() {
        d.point = b, d.lineStart = x, d.lineEnd = m, l = [], c = [];
      },
      polygonEnd: function() {
        d.point = p, d.lineStart = w, d.lineEnd = g, l = la(l);
        var y = Ns(c, i);
        l.length ? (h || (a.polygonStart(), h = !0), ma(l, Ts, y, n, a)) : y && (h || (a.polygonStart(), h = !0), a.lineStart(), n(null, null, 1, a), a.lineEnd()), h && (a.polygonEnd(), h = !1), l = c = null;
      },
      sphere: function() {
        a.polygonStart(), a.lineStart(), n(null, null, 1, a), a.lineEnd(), a.polygonEnd();
      }
    };
    function p(y, S) {
      e(y, S) && a.point(y, S);
    }
    function u(y, S) {
      r.point(y, S);
    }
    function w() {
      d.point = u, r.lineStart();
    }
    function g() {
      d.point = p, r.lineEnd();
    }
    function b(y, S) {
      f.push([y, S]), o.point(y, S);
    }
    function x() {
      o.lineStart(), f = [];
    }
    function m() {
      b(f[0][0], f[0][1]), o.lineEnd();
      var y = o.clean(), S = s.result(), v, M = S.length, _, j, k;
      if (f.pop(), c.push(f), f = null, !!M) {
        if (y & 1) {
          if (j = S[0], (_ = j.length - 1) > 0) {
            for (h || (a.polygonStart(), h = !0), a.lineStart(), v = 0; v < _; ++v) a.point((k = j[v])[0], k[1]);
            a.lineEnd();
          }
          return;
        }
        M > 1 && y & 2 && S.push(S.pop().concat(S.shift())), l.push(S.filter(Rs));
      }
    }
    return d;
  };
}
function Rs(e) {
  return e.length > 1;
}
function Ts(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - tt - U : tt - e[1]) - ((t = t.x)[0] < 0 ? t[1] - tt - U : tt - t[1]);
}
const Ui = ga(
  function() {
    return !0;
  },
  Is,
  Cs,
  [-C, -tt]
);
function Is(e) {
  var t = NaN, n = NaN, i = NaN, a;
  return {
    lineStart: function() {
      e.lineStart(), a = 1;
    },
    point: function(r, s) {
      var o = r > 0 ? C : -C, h = W(r - t);
      W(h - C) < U ? (e.point(t, n = (n + s) / 2 > 0 ? tt : -tt), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(o, n), e.point(r, n), a = 0) : i !== o && h >= C && (W(t - i) < U && (t -= i * U), W(r - o) < U && (r -= o * U), n = Us(t, n, r, s), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(o, n), a = 0), e.point(t = r, n = s), i = o;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - a;
    }
  };
}
function Us(e, t, n, i) {
  var a, r, s = D(e - n);
  return W(s) > U ? Me((D(t) * (r = H(i)) * D(n) - D(i) * (a = H(t)) * D(e)) / (a * r * s)) : (t + i) / 2;
}
function Cs(e, t, n, i) {
  var a;
  if (e == null)
    a = n * tt, i.point(-C, a), i.point(0, a), i.point(C, a), i.point(C, 0), i.point(C, -a), i.point(0, -a), i.point(-C, -a), i.point(-C, 0), i.point(-C, a);
  else if (W(e[0] - t[0]) > U) {
    var r = e[0] < t[0] ? C : -C;
    a = n * r / 2, i.point(-r, a), i.point(0, a), i.point(r, a);
  } else
    i.point(t[0], t[1]);
}
function Ds(e) {
  var t = H(e), n = 2 * X, i = t > 0, a = W(t) > U;
  function r(l, f, d, p) {
    Ps(p, e, n, d, l, f);
  }
  function s(l, f) {
    return H(l) * H(f) > t;
  }
  function o(l) {
    var f, d, p, u, w;
    return {
      lineStart: function() {
        u = p = !1, w = 1;
      },
      point: function(g, b) {
        var x = [g, b], m, y = s(g, b), S = i ? y ? 0 : c(g, b) : y ? c(g + (g < 0 ? C : -C), b) : 0;
        if (!f && (u = p = y) && l.lineStart(), y !== p && (m = h(f, x), (!m || Ye(f, m) || Ye(x, m)) && (x[2] = 1)), y !== p)
          w = 0, y ? (l.lineStart(), m = h(x, f), l.point(m[0], m[1])) : (m = h(f, x), l.point(m[0], m[1], 2), l.lineEnd()), f = m;
        else if (a && f && i ^ y) {
          var v;
          !(S & d) && (v = h(x, f, !0)) && (w = 0, i ? (l.lineStart(), l.point(v[0][0], v[0][1]), l.point(v[1][0], v[1][1]), l.lineEnd()) : (l.point(v[1][0], v[1][1]), l.lineEnd(), l.lineStart(), l.point(v[0][0], v[0][1], 3)));
        }
        y && (!f || !Ye(f, x)) && l.point(x[0], x[1]), f = x, p = y, d = S;
      },
      lineEnd: function() {
        p && l.lineEnd(), f = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return w | (u && p) << 1;
      }
    };
  }
  function h(l, f, d) {
    var p = re(l), u = re(f), w = [1, 0, 0], g = Be(p, u), b = Ue(g, g), x = g[0], m = b - x * x;
    if (!m) return !d && l;
    var y = t * b / m, S = -t * x / m, v = Be(w, g), M = Ce(w, y), _ = Ce(g, S);
    yn(M, _);
    var j = v, k = Ue(M, j), G = Ue(j, j), Z = k * k - G * (Ue(M, M) - 1);
    if (!(Z < 0)) {
      var I = Gt(Z), N = Ce(j, (-k - I) / G);
      if (yn(N, M), N = _n(N), !d) return N;
      var E = l[0], F = f[0], O = l[1], Y = f[1], A;
      F < E && (A = E, E = F, F = A);
      var z = F - E, V = W(z - C) < U, q = V || z < U;
      if (!V && Y < O && (A = O, O = Y, Y = A), q ? V ? O + Y > 0 ^ N[1] < (W(N[0] - E) < U ? O : Y) : O <= N[1] && N[1] <= Y : z > C ^ (E <= N[0] && N[0] <= F)) {
        var J = Ce(j, (-k + I) / G);
        return yn(J, M), [N, _n(J)];
      }
    }
  }
  function c(l, f) {
    var d = i ? e : C - e, p = 0;
    return l < -d ? p |= 1 : l > d && (p |= 2), f < -d ? p |= 4 : f > d && (p |= 8), p;
  }
  return ga(s, o, r, i ? [0, -e] : [-C, e - C]);
}
function Os(e, t, n, i, a, r) {
  var s = e[0], o = e[1], h = t[0], c = t[1], l = 0, f = 1, d = h - s, p = c - o, u;
  if (u = n - s, !(!d && u > 0)) {
    if (u /= d, d < 0) {
      if (u < l) return;
      u < f && (f = u);
    } else if (d > 0) {
      if (u > f) return;
      u > l && (l = u);
    }
    if (u = a - s, !(!d && u < 0)) {
      if (u /= d, d < 0) {
        if (u > f) return;
        u > l && (l = u);
      } else if (d > 0) {
        if (u < l) return;
        u < f && (f = u);
      }
      if (u = i - o, !(!p && u > 0)) {
        if (u /= p, p < 0) {
          if (u < l) return;
          u < f && (f = u);
        } else if (p > 0) {
          if (u > f) return;
          u > l && (l = u);
        }
        if (u = r - o, !(!p && u < 0)) {
          if (u /= p, p < 0) {
            if (u > f) return;
            u > l && (l = u);
          } else if (p > 0) {
            if (u < l) return;
            u < f && (f = u);
          }
          return l > 0 && (e[0] = s + l * d, e[1] = o + l * p), f < 1 && (t[0] = s + f * d, t[1] = o + f * p), !0;
        }
      }
    }
  }
}
var de = 1e9, Oe = -de;
function As(e, t, n, i) {
  function a(c, l) {
    return e <= c && c <= n && t <= l && l <= i;
  }
  function r(c, l, f, d) {
    var p = 0, u = 0;
    if (c == null || (p = s(c, f)) !== (u = s(l, f)) || h(c, l) < 0 ^ f > 0)
      do
        d.point(p === 0 || p === 3 ? e : n, p > 1 ? i : t);
      while ((p = (p + f + 4) % 4) !== u);
    else
      d.point(l[0], l[1]);
  }
  function s(c, l) {
    return W(c[0] - e) < U ? l > 0 ? 0 : 3 : W(c[0] - n) < U ? l > 0 ? 2 : 1 : W(c[1] - t) < U ? l > 0 ? 1 : 0 : l > 0 ? 3 : 2;
  }
  function o(c, l) {
    return h(c.x, l.x);
  }
  function h(c, l) {
    var f = s(c, 1), d = s(l, 1);
    return f !== d ? f - d : f === 0 ? l[1] - c[1] : f === 1 ? c[0] - l[0] : f === 2 ? c[1] - l[1] : l[0] - c[0];
  }
  return function(c) {
    var l = c, f = pa(), d, p, u, w, g, b, x, m, y, S, v, M = {
      point: _,
      lineStart: Z,
      lineEnd: I,
      polygonStart: k,
      polygonEnd: G
    };
    function _(E, F) {
      a(E, F) && l.point(E, F);
    }
    function j() {
      for (var E = 0, F = 0, O = p.length; F < O; ++F)
        for (var Y = p[F], A = 1, z = Y.length, V = Y[0], q, J, Q = V[0], B = V[1]; A < z; ++A)
          q = Q, J = B, V = Y[A], Q = V[0], B = V[1], J <= i ? B > i && (Q - q) * (i - J) > (B - J) * (e - q) && ++E : B <= i && (Q - q) * (i - J) < (B - J) * (e - q) && --E;
      return E;
    }
    function k() {
      l = f, d = [], p = [], v = !0;
    }
    function G() {
      var E = j(), F = v && E, O = (d = la(d)).length;
      (F || O) && (c.polygonStart(), F && (c.lineStart(), r(null, null, 1, c), c.lineEnd()), O && ma(d, o, E, r, c), c.polygonEnd()), l = c, d = p = u = null;
    }
    function Z() {
      M.point = N, p && p.push(u = []), S = !0, y = !1, x = m = NaN;
    }
    function I() {
      d && (N(w, g), b && y && f.rejoin(), d.push(f.result())), M.point = _, y && l.lineEnd();
    }
    function N(E, F) {
      var O = a(E, F);
      if (p && u.push([E, F]), S)
        w = E, g = F, b = O, S = !1, O && (l.lineStart(), l.point(E, F));
      else if (O && y) l.point(E, F);
      else {
        var Y = [x = Math.max(Oe, Math.min(de, x)), m = Math.max(Oe, Math.min(de, m))], A = [E = Math.max(Oe, Math.min(de, E)), F = Math.max(Oe, Math.min(de, F))];
        Os(Y, A, e, t, n, i) ? (y || (l.lineStart(), l.point(Y[0], Y[1])), l.point(A[0], A[1]), O || l.lineEnd(), v = !1) : O && (l.lineStart(), l.point(E, F), v = !1);
      }
      x = E, m = F, y = O;
    }
    return M;
  };
}
function Ci(e, t, n) {
  var i = ee(e, t - U, n).concat(t);
  return function(a) {
    return i.map(function(r) {
      return [a, r];
    });
  };
}
function Di(e, t, n) {
  var i = ee(e, t - U, n).concat(t);
  return function(a) {
    return i.map(function(r) {
      return [r, a];
    });
  };
}
function Oi() {
  var e, t, n, i, a, r, s, o, h = 10, c = h, l = 90, f = 360, d, p, u, w, g = 2.5;
  function b() {
    return { type: "MultiLineString", coordinates: x() };
  }
  function x() {
    return ee(Ie(i / l) * l, n, l).map(u).concat(ee(Ie(o / f) * f, s, f).map(w)).concat(ee(Ie(t / h) * h, e, h).filter(function(m) {
      return W(m % l) > U;
    }).map(d)).concat(ee(Ie(r / c) * c, a, c).filter(function(m) {
      return W(m % f) > U;
    }).map(p));
  }
  return b.lines = function() {
    return x().map(function(m) {
      return { type: "LineString", coordinates: m };
    });
  }, b.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        u(i).concat(
          w(s).slice(1),
          u(n).reverse().slice(1),
          w(o).reverse().slice(1)
        )
      ]
    };
  }, b.extent = function(m) {
    return arguments.length ? b.extentMajor(m).extentMinor(m) : b.extentMinor();
  }, b.extentMajor = function(m) {
    return arguments.length ? (i = +m[0][0], n = +m[1][0], o = +m[0][1], s = +m[1][1], i > n && (m = i, i = n, n = m), o > s && (m = o, o = s, s = m), b.precision(g)) : [[i, o], [n, s]];
  }, b.extentMinor = function(m) {
    return arguments.length ? (t = +m[0][0], e = +m[1][0], r = +m[0][1], a = +m[1][1], t > e && (m = t, t = e, e = m), r > a && (m = r, r = a, a = m), b.precision(g)) : [[t, r], [e, a]];
  }, b.step = function(m) {
    return arguments.length ? b.stepMajor(m).stepMinor(m) : b.stepMinor();
  }, b.stepMajor = function(m) {
    return arguments.length ? (l = +m[0], f = +m[1], b) : [l, f];
  }, b.stepMinor = function(m) {
    return arguments.length ? (h = +m[0], c = +m[1], b) : [h, c];
  }, b.precision = function(m) {
    return arguments.length ? (g = +m, d = Ci(r, a, 90), p = Di(t, e, g), u = Ci(o, s, 90), w = Di(i, n, g), b) : g;
  }, b.extentMajor([[-180, -90 + U], [180, 90 - U]]).extentMinor([[-180, -80 - U], [180, 80 + U]]);
}
const Rn = (e) => e;
var En = new qt(), Tn = new qt(), ba, ya, In, Un, Ot = {
  point: vt,
  lineStart: vt,
  lineEnd: vt,
  polygonStart: function() {
    Ot.lineStart = Hs, Ot.lineEnd = Zs;
  },
  polygonEnd: function() {
    Ot.lineStart = Ot.lineEnd = Ot.point = vt, En.add(W(Tn)), Tn = new qt();
  },
  result: function() {
    var e = En / 2;
    return En = new qt(), e;
  }
};
function Hs() {
  Ot.point = Js;
}
function Js(e, t) {
  Ot.point = wa, ba = In = e, ya = Un = t;
}
function wa(e, t) {
  Tn.add(Un * e - In * t), In = e, Un = t;
}
function Zs() {
  wa(ba, ya);
}
var se = 1 / 0, Qe = se, we = -se, Xe = we, $e = {
  point: Ys,
  lineStart: vt,
  lineEnd: vt,
  polygonStart: vt,
  polygonEnd: vt,
  result: function() {
    var e = [[se, Qe], [we, Xe]];
    return we = Xe = -(Qe = se = 1 / 0), e;
  }
};
function Ys(e, t) {
  e < se && (se = e), e > we && (we = e), t < Qe && (Qe = t), t > Xe && (Xe = t);
}
var Cn = 0, Dn = 0, ue = 0, tn = 0, en = 0, ne = 0, On = 0, An = 0, pe = 0, Ea, xa, Pt, Nt, St = {
  point: Bt,
  lineStart: Ai,
  lineEnd: Hi,
  polygonStart: function() {
    St.lineStart = Vs, St.lineEnd = Ls;
  },
  polygonEnd: function() {
    St.point = Bt, St.lineStart = Ai, St.lineEnd = Hi;
  },
  result: function() {
    var e = pe ? [On / pe, An / pe] : ne ? [tn / ne, en / ne] : ue ? [Cn / ue, Dn / ue] : [NaN, NaN];
    return Cn = Dn = ue = tn = en = ne = On = An = pe = 0, e;
  }
};
function Bt(e, t) {
  Cn += e, Dn += t, ++ue;
}
function Ai() {
  St.point = zs;
}
function zs(e, t) {
  St.point = Ws, Bt(Pt = e, Nt = t);
}
function Ws(e, t) {
  var n = e - Pt, i = t - Nt, a = Gt(n * n + i * i);
  tn += a * (Pt + e) / 2, en += a * (Nt + t) / 2, ne += a, Bt(Pt = e, Nt = t);
}
function Hi() {
  St.point = Bt;
}
function Vs() {
  St.point = Ks;
}
function Ls() {
  Sa(Ea, xa);
}
function Ks(e, t) {
  St.point = Sa, Bt(Ea = Pt = e, xa = Nt = t);
}
function Sa(e, t) {
  var n = e - Pt, i = t - Nt, a = Gt(n * n + i * i);
  tn += a * (Pt + e) / 2, en += a * (Nt + t) / 2, ne += a, a = Nt * e - Pt * t, On += a * (Pt + e), An += a * (Nt + t), pe += a * 3, Bt(Pt = e, Nt = t);
}
function va(e) {
  this._context = e;
}
va.prototype = {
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
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, wt);
        break;
      }
    }
  },
  result: vt
};
var Hn = new qt(), xn, Ga, Ma, me, ge, Ee = {
  point: vt,
  lineStart: function() {
    Ee.point = qs;
  },
  lineEnd: function() {
    xn && ka(Ga, Ma), Ee.point = vt;
  },
  polygonStart: function() {
    xn = !0;
  },
  polygonEnd: function() {
    xn = null;
  },
  result: function() {
    var e = +Hn;
    return Hn = new qt(), e;
  }
};
function qs(e, t) {
  Ee.point = ka, Ga = me = e, Ma = ge = t;
}
function ka(e, t) {
  me -= e, ge -= t, Hn.add(Gt(me * me + ge * ge)), me = e, ge = t;
}
let Ji, nn, Zi, Yi;
class zi {
  constructor(t) {
    this._append = t == null ? Fa : Bs(t), this._radius = 4.5, this._ = "";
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
        if (this._append`M${t},${n}`, this._radius !== Zi || this._append !== nn) {
          const i = this._radius, a = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, Zi = i, nn = this._append, Yi = this._, this._ = a;
        }
        this._ += Yi;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Fa(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function Bs(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Fa;
  if (t !== Ji) {
    const n = 10 ** t;
    Ji = t, nn = function(a) {
      let r = 1;
      this._ += a[0];
      for (const s = a.length; r < s; ++r)
        this._ += Math.round(arguments[r] * n) / n + a[r];
    };
  }
  return nn;
}
function Ae(e, t) {
  let n = 3, i = 4.5, a, r;
  function s(o) {
    return o && (typeof i == "function" && r.pointRadius(+i.apply(this, arguments)), Xt(o, a(r))), r.result();
  }
  return s.area = function(o) {
    return Xt(o, a(Ot)), Ot.result();
  }, s.measure = function(o) {
    return Xt(o, a(Ee)), Ee.result();
  }, s.bounds = function(o) {
    return Xt(o, a($e)), $e.result();
  }, s.centroid = function(o) {
    return Xt(o, a(St)), St.result();
  }, s.projection = function(o) {
    return arguments.length ? (a = o == null ? (e = null, Rn) : (e = o).stream, s) : e;
  }, s.context = function(o) {
    return arguments.length ? (r = o == null ? (t = null, new zi(n)) : new va(t = o), typeof i != "function" && r.pointRadius(i), s) : t;
  }, s.pointRadius = function(o) {
    return arguments.length ? (i = typeof o == "function" ? o : (r.pointRadius(+o), +o), s) : i;
  }, s.digits = function(o) {
    if (!arguments.length) return n;
    if (o == null) n = null;
    else {
      const h = Math.floor(o);
      if (!(h >= 0)) throw new RangeError(`invalid digits: ${o}`);
      n = h;
    }
    return t === null && (r = new zi(n)), s;
  }, s.projection(e).digits(n).context(t);
}
function Qn(e) {
  return function(t) {
    var n = new Jn();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function Jn() {
}
Jn.prototype = {
  constructor: Jn,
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
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), Xt(n, e.stream($e)), t($e.result()), i != null && e.clipExtent(i), e;
}
function _a(e, t, n) {
  return Xn(e, function(i) {
    var a = t[1][0] - t[0][0], r = t[1][1] - t[0][1], s = Math.min(a / (i[1][0] - i[0][0]), r / (i[1][1] - i[0][1])), o = +t[0][0] + (a - s * (i[1][0] + i[0][0])) / 2, h = +t[0][1] + (r - s * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * s).translate([o, h]);
  }, n);
}
function Qs(e, t, n) {
  return _a(e, [[0, 0], t], n);
}
function Xs(e, t, n) {
  return Xn(e, function(i) {
    var a = +t, r = a / (i[1][0] - i[0][0]), s = (a - r * (i[1][0] + i[0][0])) / 2, o = -r * i[0][1];
    e.scale(150 * r).translate([s, o]);
  }, n);
}
function $s(e, t, n) {
  return Xn(e, function(i) {
    var a = +t, r = a / (i[1][1] - i[0][1]), s = -r * i[0][0], o = (a - r * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * r).translate([s, o]);
  }, n);
}
var Wi = 16, to = H(30 * X);
function Vi(e, t) {
  return +t ? no(e, t) : eo(e);
}
function eo(e) {
  return Qn({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function no(e, t) {
  function n(i, a, r, s, o, h, c, l, f, d, p, u, w, g) {
    var b = c - i, x = l - a, m = b * b + x * x;
    if (m > 4 * t && w--) {
      var y = s + d, S = o + p, v = h + u, M = Gt(y * y + S * S + v * v), _ = Tt(v /= M), j = W(W(v) - 1) < U || W(r - f) < U ? (r + f) / 2 : Yt(S, y), k = e(j, _), G = k[0], Z = k[1], I = G - i, N = Z - a, E = x * I - b * N;
      (E * E / m > t || W((b * I + x * N) / m - 0.5) > 0.3 || s * d + o * p + h * u < to) && (n(i, a, r, s, o, h, G, Z, j, y /= M, S /= M, v, w, g), g.point(G, Z), n(G, Z, j, y, S, v, c, l, f, d, p, u, w, g));
    }
  }
  return function(i) {
    var a, r, s, o, h, c, l, f, d, p, u, w, g = {
      point: b,
      lineStart: x,
      lineEnd: y,
      polygonStart: function() {
        i.polygonStart(), g.lineStart = S;
      },
      polygonEnd: function() {
        i.polygonEnd(), g.lineStart = x;
      }
    };
    function b(_, j) {
      _ = e(_, j), i.point(_[0], _[1]);
    }
    function x() {
      f = NaN, g.point = m, i.lineStart();
    }
    function m(_, j) {
      var k = re([_, j]), G = e(_, j);
      n(f, d, l, p, u, w, f = G[0], d = G[1], l = _, p = k[0], u = k[1], w = k[2], Wi, i), i.point(f, d);
    }
    function y() {
      g.point = b, i.lineEnd();
    }
    function S() {
      x(), g.point = v, g.lineEnd = M;
    }
    function v(_, j) {
      m(a = _, j), r = f, s = d, o = p, h = u, c = w, g.point = m;
    }
    function M() {
      n(f, d, l, p, u, w, r, s, a, o, h, c, Wi, i), g.lineEnd = y, y();
    }
    return g;
  };
}
var io = Qn({
  point: function(e, t) {
    this.stream.point(e * X, t * X);
  }
});
function ao(e) {
  return Qn({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function ro(e, t, n, i, a) {
  function r(s, o) {
    return s *= i, o *= a, [t + e * s, n - e * o];
  }
  return r.invert = function(s, o) {
    return [(s - t) / e * i, (n - o) / e * a];
  }, r;
}
function Li(e, t, n, i, a, r) {
  if (!r) return ro(e, t, n, i, a);
  var s = H(r), o = D(r), h = s * e, c = o * e, l = s / e, f = o / e, d = (o * n - s * t) / e, p = (o * t + s * n) / e;
  function u(w, g) {
    return w *= i, g *= a, [h * w - c * g + t, n - c * w - h * g];
  }
  return u.invert = function(w, g) {
    return [i * (l * w - f * g + d), a * (p - f * w - l * g)];
  }, u;
}
function Qt(e) {
  return ja(function() {
    return e;
  })();
}
function ja(e) {
  var t, n = 150, i = 480, a = 250, r = 0, s = 0, o = 0, h = 0, c = 0, l, f = 0, d = 1, p = 1, u = null, w = Ui, g = null, b, x, m, y = Rn, S = 0.5, v, M, _, j, k;
  function G(E) {
    return _(E[0] * X, E[1] * X);
  }
  function Z(E) {
    return E = _.invert(E[0], E[1]), E && [E[0] * dt, E[1] * dt];
  }
  G.stream = function(E) {
    return j && k === E ? j : j = io(ao(l)(w(v(y(k = E)))));
  }, G.preclip = function(E) {
    return arguments.length ? (w = E, u = void 0, N()) : w;
  }, G.postclip = function(E) {
    return arguments.length ? (y = E, g = b = x = m = null, N()) : y;
  }, G.clipAngle = function(E) {
    return arguments.length ? (w = +E ? Ds(u = E * X) : (u = null, Ui), N()) : u * dt;
  }, G.clipExtent = function(E) {
    return arguments.length ? (y = E == null ? (g = b = x = m = null, Rn) : As(g = +E[0][0], b = +E[0][1], x = +E[1][0], m = +E[1][1]), N()) : g == null ? null : [[g, b], [x, m]];
  }, G.scale = function(E) {
    return arguments.length ? (n = +E, I()) : n;
  }, G.translate = function(E) {
    return arguments.length ? (i = +E[0], a = +E[1], I()) : [i, a];
  }, G.center = function(E) {
    return arguments.length ? (r = E[0] % 360 * X, s = E[1] % 360 * X, I()) : [r * dt, s * dt];
  }, G.rotate = function(E) {
    return arguments.length ? (o = E[0] % 360 * X, h = E[1] % 360 * X, c = E.length > 2 ? E[2] % 360 * X : 0, I()) : [o * dt, h * dt, c * dt];
  }, G.angle = function(E) {
    return arguments.length ? (f = E % 360 * X, I()) : f * dt;
  }, G.reflectX = function(E) {
    return arguments.length ? (d = E ? -1 : 1, I()) : d < 0;
  }, G.reflectY = function(E) {
    return arguments.length ? (p = E ? -1 : 1, I()) : p < 0;
  }, G.precision = function(E) {
    return arguments.length ? (v = Vi(M, S = E * E), N()) : Gt(S);
  }, G.fitExtent = function(E, F) {
    return _a(G, E, F);
  }, G.fitSize = function(E, F) {
    return Qs(G, E, F);
  }, G.fitWidth = function(E, F) {
    return Xs(G, E, F);
  }, G.fitHeight = function(E, F) {
    return $s(G, E, F);
  };
  function I() {
    var E = Li(n, 0, 0, d, p, f).apply(null, t(r, s)), F = Li(n, i - E[0], a - E[1], d, p, f);
    return l = ua(o, h, c), M = Pn(t, F), _ = Pn(l, M), v = Vi(M, S), N();
  }
  function N() {
    return j = k = null, G;
  }
  return function() {
    return t = e.apply(this, arguments), G.invert = t.invert && Z, I();
  };
}
function Pa(e) {
  var t = 0, n = C / 3, i = ja(e), a = i(t, n);
  return a.parallels = function(r) {
    return arguments.length ? i(t = r[0] * X, n = r[1] * X) : [t * dt, n * dt];
  }, a;
}
function so(e) {
  var t = H(e);
  function n(i, a) {
    return [i * t, D(a) / t];
  }
  return n.invert = function(i, a) {
    return [i / t, Tt(a * t)];
  }, n;
}
function oo(e, t) {
  var n = D(e), i = (n + D(t)) / 2;
  if (W(i) < U) return so(e);
  var a = 1 + n * (2 * i - n), r = Gt(a) / i;
  function s(o, h) {
    var c = Gt(a - 2 * i * D(h)) / i;
    return [c * D(o *= i), r - c * H(o)];
  }
  return s.invert = function(o, h) {
    var c = r - h, l = Yt(o, W(c)) * Zt(c);
    return c * i < 0 && (l -= C * Zt(o) * Zt(c)), [l / i, Tt((a - (o * o + c * c) * i * i) / (2 * i))];
  }, s;
}
function Ki() {
  return Pa(oo).scale(155.424).center([0, 33.6442]);
}
function co(e) {
  return function(t, n) {
    var i = H(t), a = H(n), r = e(i * a);
    return r === 1 / 0 ? [2, 0] : [
      r * a * D(t),
      r * D(n)
    ];
  };
}
function rn(e) {
  return function(t, n) {
    var i = Gt(t * t + n * n), a = e(i), r = D(a), s = H(a);
    return [
      Yt(t * r, i * s),
      Tt(i && n * r / i)
    ];
  };
}
var Na = co(function(e) {
  return Gt(2 / (1 + e));
});
Na.invert = rn(function(e) {
  return 2 * Tt(e / 2);
});
function qi() {
  return Qt(Na).scale(124.75).clipAngle(180 - 1e-3);
}
function sn(e, t) {
  return [e, kn(da((tt + t) / 2))];
}
sn.invert = function(e, t) {
  return [e, 2 * Me(Fs(t)) - tt];
};
function lo() {
  return fo(sn).scale(961 / wt);
}
function fo(e) {
  var t = Qt(e), n = t.center, i = t.scale, a = t.translate, r = t.clipExtent, s = null, o, h, c;
  t.scale = function(f) {
    return arguments.length ? (i(f), l()) : i();
  }, t.translate = function(f) {
    return arguments.length ? (a(f), l()) : a();
  }, t.center = function(f) {
    return arguments.length ? (n(f), l()) : n();
  }, t.clipExtent = function(f) {
    return arguments.length ? (f == null ? s = o = h = c = null : (s = +f[0][0], o = +f[0][1], h = +f[1][0], c = +f[1][1]), l()) : s == null ? null : [[s, o], [h, c]];
  };
  function l() {
    var f = C * i(), d = t(js(t.rotate()).invert([0, 0]));
    return r(s == null ? [[d[0] - f, d[1] - f], [d[0] + f, d[1] + f]] : e === sn ? [[Math.max(d[0] - f, s), o], [Math.min(d[0] + f, h), c]] : [[s, Math.max(d[1] - f, o)], [h, Math.min(d[1] + f, c)]]);
  }
  return l();
}
function He(e) {
  return da((tt + e) / 2);
}
function ho(e, t) {
  var n = H(e), i = e === t ? D(e) : kn(n / H(t)) / kn(He(t) / He(e)), a = n * bn(He(e), i) / i;
  if (!i) return sn;
  function r(s, o) {
    a > 0 ? o < -tt + U && (o = -tt + U) : o > tt - U && (o = tt - U);
    var h = a / bn(He(o), i);
    return [h * D(i * s), a - h * H(i * s)];
  }
  return r.invert = function(s, o) {
    var h = a - o, c = Zt(i) * Gt(s * s + h * h), l = Yt(s, W(h)) * Zt(h);
    return h * i < 0 && (l -= C * Zt(s) * Zt(h)), [l / i, 2 * Me(bn(a / c, 1 / i)) - tt];
  }, r;
}
function uo() {
  return Pa(ho).scale(109.5).parallels([30, 30]);
}
function Zn(e, t) {
  return [e, t];
}
Zn.invert = Zn;
function Yn() {
  return Qt(Zn).scale(152.63);
}
function Ra(e, t) {
  var n = H(t), i = H(e) * n;
  return [n * D(e) / i, D(t) / i];
}
Ra.invert = rn(Me);
function po() {
  return Qt(Ra).scale(144.049).clipAngle(60);
}
function Ta(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
Ta.invert = function(e, t) {
  var n = t, i = 25, a;
  do {
    var r = n * n, s = r * r;
    n -= a = (n * (1.007226 + r * (0.015085 + s * (-0.044475 + 0.028874 * r - 5916e-6 * s))) - t) / (1.007226 + r * (0.015085 * 3 + s * (-0.044475 * 7 + 0.028874 * 9 * r - 5916e-6 * 11 * s)));
  } while (W(a) > U && --i > 0);
  return [
    e / (0.8707 + (r = n * n) * (-0.131979 + r * (-0.013791 + r * r * r * (3971e-6 - 1529e-6 * r)))),
    n
  ];
};
function Bi() {
  return Qt(Ta).scale(175.295);
}
function Ia(e, t) {
  return [H(t) * D(e), D(t)];
}
Ia.invert = rn(Tt);
function mo() {
  return Qt(Ia).scale(249.5).clipAngle(90 + U);
}
function Ua(e, t) {
  var n = H(t), i = 1 + H(e) * n;
  return [n * D(e) / i, D(t) / i];
}
Ua.invert = rn(function(e) {
  return 2 * Me(e);
});
function go() {
  return Qt(Ua).scale(250).clipAngle(142);
}
const bo = {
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
class yo {
  constructor(t, n, i, a, r = {}) {
    this._lons = t, this._lats = n, this._opts = { ...bo, ...r };
    const s = t.length, o = n.length;
    this._nlon = s, this._nlat = o, this._u = Qi(i, o, s), this._v = Qi(a, o, s);
    let h = 1 / 0, c = -1 / 0;
    for (let l = 0; l < this._u.length; l++) {
      const f = Math.hypot(this._u[l], this._v[l]);
      isFinite(f) && (f < h && (h = f), f > c && (c = f));
    }
    this._minM = r.vmin ?? h, this._maxM = r.vmax ?? c;
  }
  /**
   * Render arrows as SVG path elements into an existing <g> group.
   * @param {SVGGElement} group        SVG group element to render into
   * @param {Function}    projectFn    [lon, lat] → [x, y] in pixels
   * @param {number}      canvasWidth  used for density auto-tuning
   */
  render(t, n, i) {
    const a = this._opts, r = this._nlon, s = this._nlat, o = "http://www.w3.org/2000/svg", h = a.density ?? Math.max(1, Math.round(r / 30)), c = a.cmap ? Jt(a.cmap) : null, l = this._maxM - this._minM || 1;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let f = 0; f < s; f += h)
      for (let d = 0; d < r; d += h) {
        const p = f * r + d, u = this._u[p], w = this._v[p];
        if (!isFinite(u) || !isFinite(w)) continue;
        const g = Math.hypot(u, w);
        if (g === 0) continue;
        const b = n([this._lons[d], this._lats[f]]);
        if (!b) continue;
        const x = 0.5, m = n([this._lons[d] + x, this._lats[f]]), y = n([this._lons[d], this._lats[f] + x]);
        if (!m || !y) continue;
        const S = (m[0] - b[0]) / x, v = (m[1] - b[1]) / x, M = (y[0] - b[0]) / x, _ = (y[1] - b[1]) / x, j = Math.min(g, this._maxM) / this._maxM * a.scale, k = u / g, G = w / g, Z = (S * k + M * G) * j / Math.hypot(S, v), I = (v * k + _ * G) * j / Math.hypot(S, v), N = c ? `rgb(${c(Math.max(0, Math.min(1, (g - this._minM) / l))).join(",")})` : a.color, E = b[0] - Z / 2, F = b[1] - I / 2, O = b[0] + Z / 2, Y = b[1] + I / 2, A = document.createElementNS(o, "line");
        A.setAttribute("x1", E), A.setAttribute("y1", F), A.setAttribute("x2", O), A.setAttribute("y2", Y), A.setAttribute("stroke", N), A.setAttribute("stroke-width", a.linewidth), A.setAttribute("stroke-linecap", "round"), t.appendChild(A);
        const z = Math.atan2(I, Z), V = a.headSize, q = O - V * Math.cos(z - Math.PI / 7), J = Y - V * Math.sin(z - Math.PI / 7), Q = O - V * Math.cos(z + Math.PI / 7), B = Y - V * Math.sin(z + Math.PI / 7), $ = document.createElementNS(o, "polygon");
        $.setAttribute("points", `${O},${Y} ${q},${J} ${Q},${B}`), $.setAttribute("fill", N), t.appendChild($);
      }
  }
}
function Qi(e, t, n) {
  if (e instanceof Float32Array || e instanceof Float64Array || !Array.isArray(e[0])) return e;
  const a = new Float32Array(t * n);
  for (let r = 0; r < t; r++)
    for (let s = 0; s < n; s++)
      a[r * n + s] = e[r][s];
  return a;
}
const wo = {
  equirectangular: Yn,
  platecarree: Yn,
  mercator: lo,
  orthographic: mo,
  naturalearth: Bi,
  naturalearth1: Bi,
  stereographic: go,
  azimuthalequalarea: qi,
  equalarea: qi,
  coniquequalarea: Ki,
  albers: Ki,
  lambertconformal: uo,
  gnomonic: po
};
function Eo(e) {
  const t = (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
  return wo[t] ?? Yn;
}
const Xi = 960;
class Ro {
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
      background: a = "#090912",
      graticule: r = !0,
      graticuleColor: s = "rgba(255,255,255,0.09)",
      center: o = [0, 0],
      rotate: h = null,
      tooltip: c = !0,
      interactive: l = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: f = null
    } = n;
    this._background = a, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._fieldData = null, this._gratEl = null, this._activeAnims = [], this._extent = f || null, this._projName = i, this._bgImageData = null;
    const d = this._el.getBoundingClientRect();
    this._w = d.width || 900, this._h = d.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = a, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const u = "http://www.w3.org/2000/svg";
    if (this._NS = u, this._svg = document.createElementNS(u, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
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
    })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", this._onClick.bind(this)), l && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = Eo(i)().fitSize([this._w, this._h], { type: "Sphere" }), h ? this._proj.rotate(h) : (o[0] !== 0 || o[1] !== 0) && this._proj.rotate([-o[0], -o[1], 0]), f) {
      const [w, g, b, x] = f, m = Math.min(this._w, this._h) * 0.04, y = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[w, b], [w, x], [g, x], [g, b], [w, b]]]
        }
      };
      this._proj.fitExtent([[m, m], [this._w - m, this._h - m]], y);
    }
    this._path = Ae().projection(this._proj), this._sphereSvg = document.createElementNS(u, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(u, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", a), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), r && (this._gratEl = document.createElementNS(u, "path"), this._gratEl.setAttribute("d", this._path(Oi()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", s), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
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
  pcolormesh(t, n, i, a = {}) {
    const r = ++this._nextId, { cmap: s = "viridis", alpha: o = 0.85, vmin: h = null, vmax: c = null } = a, l = ze(t, n, i, h, c);
    return this._rasterize(l, t, n, Jt(s), o, null), this._storeField(t, n, l, a), this._layers.push({ id: r, type: "pcolormesh", lons: t, lats: n, field: i, opts: a }), r;
  }
  /**
   * Banded colour-filled field.  Equivalent to ax.contourf() in cartopy.
   * @param {number} opts.levels   Number of discrete bands (default 12)
   */
  contourf(t, n, i, a = {}) {
    const r = ++this._nextId, { cmap: s = "viridis", alpha: o = 0.85, levels: h = 12, vmin: c = null, vmax: l = null } = a, f = ze(t, n, i, c, l);
    return this._rasterize(f, t, n, Jt(s), o, h), this._storeField(t, n, f, a), this._layers.push({ id: r, type: "contourf", lons: t, lats: n, field: i, opts: a }), r;
  }
  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(t, n, i, a = {}) {
    const r = ++this._nextId, s = this._renderContourSvg(t, n, i, a);
    return this._svg.appendChild(s), this._layers.push({ id: r, type: "contour", lons: t, lats: n, field: i, opts: a, svgGroup: s }), r;
  }
  /**
   * Add a geographic feature (coastlines, borders) as SVG paths.
   * GeoJSON is fetched once and cached for reprojection on setExtent().
   * @param {string} type   'coastlines' | 'borders'
   * @param {object} opts   { color, linewidth, opacity, url }
   */
  addFeature(t, n = {}) {
    const i = t === "coastlines" ? "rgba(200,220,255,0.85)" : "rgba(180,180,200,0.5)", { color: a = i, linewidth: r = 0.8, opacity: s = 1, url: o = null, fill: h = "none" } = n, c = this._featureGroups.find((u) => u.type === t);
    if (c)
      return c.opts = { color: a, linewidth: r, opacity: s }, c.svgGroup.setAttribute("opacity", String(s)), c.geojson && this._renderFeature(c), this;
    const l = o || ha[t];
    if (!l)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const f = this._NS, d = document.createElementNS(f, "g");
    d.setAttribute("class", `tp-feature-${t}`), d.setAttribute("opacity", String(s)), this._svg.appendChild(d);
    const p = { type: t, opts: { color: a, linewidth: r, opacity: s, fill: h }, svgGroup: d, geojson: null };
    return this._featureGroups.push(p), fetch(l).then((u) => u.json()).then((u) => {
      p.geojson = u, this._renderFeature(p);
    }).catch((u) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, u)), this;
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
  quiver(t, n, i, a, r = {}) {
    const s = ++this._nextId, o = this._NS, h = document.createElementNS(o, "g");
    h.setAttribute("class", `tp-quiver-${s}`), this._svg.appendChild(h);
    const c = new yo(t, n, i, a, r);
    return c.render(h, (l) => this._proj(l), this._w), this._layers.push({ id: s, type: "quiver", lons: t, lats: n, u: i, v: a, opts: r, svgGroup: h, qLayer: c }), s;
  }
  /**
   * Drop a labelled marker at a geographic point.
   * Equivalent to ax.plot(lon, lat, marker='*') in cartopy.
   * @returns {number} marker id (use clearMarker(id) to remove)
   */
  marker(t, n, i = {}) {
    const {
      label: a = null,
      color: r = "#fbbf24",
      size: s = 6,
      ringColor: o = "rgba(0,0,0,0.85)"
    } = i, h = this._NS, c = document.createElementNS(h, "g");
    c.setAttribute("class", "tp-marker");
    const l = document.createElementNS(h, "circle"), f = document.createElementNS(h, "circle");
    c.appendChild(f), c.appendChild(l);
    let d = null;
    a && (d = document.createElementNS(h, "text"), d.setAttribute("font-size", "11"), d.setAttribute("font-family", "system-ui, sans-serif"), d.setAttribute("fill", "#e2e8f0"), d.setAttribute("paint-order", "stroke"), d.setAttribute("stroke", "rgba(0,0,0,0.85)"), d.setAttribute("stroke-width", "3"), d.textContent = a, c.appendChild(d));
    const p = { lat: t, lon: n, color: r, size: s, ringColor: o, label: a, svgEl: c, circleEl: l, ringEl: f, labelEl: d, id: ++this._nextId };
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
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, a = t.clientY - n.top, r = this._proj.invert([i, a]);
    if (!r) return;
    const [s, o] = r;
    if (!isFinite(s) || !isFinite(o)) return;
    let h = NaN;
    if (this._fieldData) {
      const c = this._fieldData;
      h = Sn(s, o, c.lons, c.lats, c.get, c.nlon, c.nlat);
    }
    for (const c of this._clickHandlers) c({ lat: o, lon: s, value: h, x: i, y: a });
  }
  _setupInteraction() {
    let t = !1, n = !1, i, a, r, s;
    this._canvas.style.cursor = "grab", this._canvas.addEventListener("mousedown", (c) => {
      t = !0, n = !1, i = c.clientX, a = c.clientY;
      const l = this._proj.translate();
      r = l[0], s = l[1], this._canvas.style.cursor = "grabbing", c.preventDefault();
    });
    const o = (c) => {
      if (!t) return;
      const l = c.clientX - i, f = c.clientY - a;
      (Math.abs(l) > 3 || Math.abs(f) > 3) && (n = !0), this._proj.translate([r + l, s + f]), this._redrawAll();
    }, h = () => {
      t && (t = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", o), window.addEventListener("mouseup", h), this._canvas.addEventListener("click", (c) => {
      n && (c.stopImmediatePropagation(), n = !1);
    }, !0), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const l = c.deltaY < 0 ? 1.12 : 1 / 1.12, f = this._canvas.getBoundingClientRect(), d = c.clientX - f.left, p = c.clientY - f.top, u = this._proj.scale(), w = this._proj.translate(), g = u * l, b = d - (d - w[0]) * (g / u), x = p - (p - w[1]) * (g / u);
      this._proj.scale(g).translate([b, x]), this._redrawAll();
    }, { passive: !1 });
  }
  _renderFeature(t) {
    t.svgGroup.innerHTML = "";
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
      interval: a = 600,
      loop: r = !0,
      layerOptions: s = {},
      onFrame: o = null
    } = n;
    let h, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, h = t.frames) : h = t;
    let f = 0, d = !1, p = null;
    const u = (S) => {
      const v = h[S], M = c ?? v.lons, _ = l ?? v.lats;
      this.clear(i), this[i](M, _, v.field, s), o == null || o(S, v);
    }, w = () => {
      u(f), f = (f + 1) % h.length, !r && f === 0 && b();
    }, g = () => {
      d || (d = !0, w(), p = setInterval(w, a));
    }, b = () => {
      d = !1, clearInterval(p);
    }, x = () => {
      b(), f = 0, this.clear(i);
    }, m = (S) => {
      f = Math.max(0, Math.min(h.length - 1, S)), u(f);
    };
    g();
    const y = { play: g, pause: b, stop: x, seek: m, get frame() {
      return f;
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
      y: a = 18,
      color: r = "rgba(226,232,240,0.92)",
      fontSize: s = 14,
      anchor: o = "middle"
    } = n, h = this._NS;
    return this._titleEl || (this._titleEl = document.createElementNS(h, "text"), this._titleEl.setAttribute("class", "tp-title"), this._titleEl.setAttribute("font-family", "system-ui, sans-serif"), this._svg.appendChild(this._titleEl)), this._titleEl.setAttribute("x", i), this._titleEl.setAttribute("y", a), this._titleEl.setAttribute("fill", r), this._titleEl.setAttribute("font-size", s), this._titleEl.setAttribute("text-anchor", o), this._titleEl.textContent = t, this;
  }
  /**
   * Tear down: stop animations, remove DOM, disconnect observers.
   */
  dispose() {
    var t, n;
    this._activeAnims.forEach((i) => {
      var a;
      return (a = i.pause) == null ? void 0 : a.call(i);
    }), this._activeAnims = [], (t = this._resizeObs) == null || t.disconnect(), this._clickHandlers = [], this._layers.forEach((i) => {
      var a;
      return (a = i.svgGroup) == null ? void 0 : a.remove();
    }), this._layers = [], this._featureGroups.forEach((i) => i.svgGroup.remove()), this._featureGroups = [], this._markers.forEach((i) => i.svgEl.remove()), this._markers = [], this._svg.remove(), this._sphereSvg.remove(), this._canvas.remove(), (n = this._tip) == null || n.remove();
  }
  _handleResize() {
    const t = this._el.getBoundingClientRect(), n = Math.round(t.width || this._w), i = Math.round(t.height || this._h);
    if (n === this._w && i === this._h || n < 10 || i < 10) return;
    this._w = n, this._h = i, this._canvas.width = n, this._canvas.height = i, this._svg.setAttribute("width", n), this._svg.setAttribute("height", i), this._sphereSvg.setAttribute("width", n), this._sphereSvg.setAttribute("height", i);
    const a = this._proj.rotate();
    if (this._extent) {
      const [r, s, o, h] = this._extent, c = Math.min(n, i) * 0.04;
      this._proj.fitExtent(
        [[c, c], [n - c, i - c]],
        { type: "Feature", geometry: {
          type: "Polygon",
          coordinates: [[[r, o], [r, h], [s, h], [s, o], [r, o]]]
        } }
      );
    } else
      this._proj.fitSize([n, i], { type: "Sphere" }), this._proj.rotate(a);
    this._path = Ae().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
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
  setExtent([t, n, i, a]) {
    this._extent = [t, n, i, a];
    const r = Math.min(this._w, this._h) * 0.04;
    return this._proj.fitExtent(
      [[r, r], [this._w - r, this._h - r]],
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[t, i], [t, a], [n, a], [n, i], [t, i]]]
        }
      }
    ), this._path = Ae().projection(this._proj), this._redrawAll(), this;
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
      const a = i.getContext("2d");
      a.drawImage(n, 0, 0), this._bgImageData = a.getImageData(0, 0, n.width, n.height), this._redrawAll();
    }, n.src = t, this;
  }
  /**
   * Paint only the background image through the projection (no field layers).
   * Used when no pcolormesh/contourf layer exists yet.
   */
  _drawBackgroundOnly() {
    if (!this._bgImageData) return;
    const t = Math.min(this._w, Xi), n = Math.round(t * (this._h / this._w)), i = this._w / t, a = this._h / n, r = document.createElement("canvas");
    r.width = t, r.height = n;
    const s = r.getContext("2d"), o = s.createImageData(t, n), h = o.data, c = this._bgImageData.width, l = this._bgImageData.height, f = this._bgImageData.data;
    for (let d = 0; d < n; d++)
      for (let p = 0; p < t; p++) {
        const u = (p + 0.5) * i, w = (d + 0.5) * a;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [v, M] = this._proj.translate(), _ = this._proj.scale(), j = u - v, k = w - M;
          if (j * j + k * k > _ * _) continue;
        }
        const g = this._proj.invert([u, w]);
        if (!g) continue;
        const [b, x] = g;
        if (!isFinite(b) || !isFinite(x)) continue;
        const m = this._proj([b, x]);
        if (m && (Math.abs(m[0] - u) > 1 || Math.abs(m[1] - w) > 1)) continue;
        const y = Math.round((b + 180) / 360 * (c - 1)), S = Math.round((90 - x) / 180 * (l - 1));
        if (y >= 0 && y < c && S >= 0 && S < l) {
          const v = (S * c + y) * 4, M = (d * t + p) * 4;
          h[M] = f[v], h[M + 1] = f[v + 1], h[M + 2] = f[v + 2], h[M + 3] = 255;
        }
      }
    s.putImageData(o, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(r, 0, 0, this._w, this._h);
  }
  _redrawAll() {
    this._path = Ae().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path(Oi()())), this._ctx.clearRect(0, 0, this._w, this._h), this._bgImageData && this._layers.length === 0 && this._drawBackgroundOnly();
    for (const t of this._layers)
      if (t.type === "pcolormesh" || t.type === "contourf") {
        const { lons: n, lats: i, field: a, opts: r } = t, s = ze(n, i, a, r.vmin ?? null, r.vmax ?? null), o = t.type === "contourf" ? r.levels ?? 12 : null;
        this._rasterize(
          s,
          n,
          i,
          Jt(r.cmap ?? "viridis"),
          r.alpha ?? 0.85,
          o
        ), this._storeField(n, i, s, r);
      }
    for (const t of this._layers)
      if (t.type === "contour" && t.svgGroup) {
        t.svgGroup.remove();
        const n = this._renderContourSvg(t.lons, t.lats, t.field, t.opts);
        t.svgGroup = n, this._svg.appendChild(n);
      }
    for (const t of this._featureGroups)
      t.geojson && this._renderFeature(t);
    for (const t of this._layers)
      t.type === "quiver" && t.qLayer && t.svgGroup && t.qLayer.render(t.svgGroup, (n) => this._proj(n), this._w);
    for (const t of this._markers) this._renderMarker(t);
  }
  // Renders contour isolines as an SVG <g>; shared by contour() and _redrawAll()
  // so the interactive and reprojected paths can never drift apart.
  _renderContourSvg(t, n, i, a) {
    const {
      levels: r = 8,
      cmap: s = null,
      color: o = "rgba(255,255,255,0.75)",
      alpha: h = 0.9,
      vmin: c = null,
      vmax: l = null,
      linewidth: f = 1.2,
      smoothFactor: d = 4,
      chaikin: p = 2
    } = a, { flat: u, nlon: w, nlat: g, minV: b, maxV: x } = xo(t, n, i, c, l), m = x - b || 1, y = s ? Jt(s) : null;
    let S = u, v = w, M = g;
    d > 1 && ({ field: S, nlon: v, nlat: M } = So(u, g, w, d));
    const _ = Array.isArray(r) ? r : Array.from({ length: Math.max(0, r - 1) }, (E, F) => b + (F + 1) / r * m), j = fa().size([v, M]).thresholds(_)(S), k = t[t.length - 1] - t[0], G = n[n.length - 1] - n[0], Z = this._NS, I = document.createElementNS(Z, "g");
    I.setAttribute("opacity", String(h));
    const N = Math.max(100, this._w * 0.25);
    for (const E of j) {
      const F = Math.max(0, Math.min(1, (E.value - b) / m)), O = y ? `rgb(${y(F).join(",")})` : o;
      for (const Y of E.coordinates)
        for (let A of Y) {
          p > 0 && (A = vo(A, p));
          const z = A.map(([J, Q]) => [
            t[0] + J / (v - 1) * k,
            n[0] + Q / (M - 1) * G
          ]), V = [];
          let q = [z[0]];
          for (let J = 0; J < z.length - 1; J++) {
            const Q = z[J], B = z[J + 1], [$, ut] = A[J], [pt, yt] = A[J + 1], lt = 0.01;
            if ($ < lt && pt < lt || $ > v - 1 - lt && pt > v - 1 - lt || ut < lt && yt < lt || ut > M - 1 - lt && yt > M - 1 - lt) {
              V.push(q), q = [B];
              continue;
            }
            const it = this._proj(Q), At = this._proj(B);
            let oe = !1;
            if (it && At && isFinite(it[0]) && isFinite(it[1]) && isFinite(At[0]) && isFinite(At[1])) {
              const ce = it[0] - At[0], ke = it[1] - At[1];
              ce * ce + ke * ke > N * N && (oe = !0);
            } else
              oe = !0;
            oe ? (V.push(q), q = [B]) : q.push(B);
          }
          q.length > 0 && V.push(q);
          for (const J of V) {
            if (J.length < 2) continue;
            const Q = document.createElementNS(Z, "path");
            Q.setAttribute("d", this._path({ type: "LineString", coordinates: J })), Q.setAttribute("fill", "none"), Q.setAttribute("stroke", O), Q.setAttribute("stroke-width", String(f)), I.appendChild(Q);
          }
        }
    }
    return I;
  }
  // ── Internals ─────────────────────────────────────────────────────────────
  /**
   * Rasterise a field to the canvas by inverting the projection pixel-by-pixel.
   * Uses an offscreen canvas at RASTER_CAP resolution, then upscales — so
   * rasterisation cost is bounded regardless of display size.
   */
  _rasterize(t, n, i, a, r, s) {
    const { get: o, nlon: h, nlat: c, minV: l, maxV: f } = t, d = f - l || 1, p = Math.round(Math.max(0, Math.min(1, r)) * 255), u = Math.min(this._w, Xi), w = Math.round(u * (this._h / this._w)), g = this._w / u, b = this._h / w, x = document.createElement("canvas");
    x.width = u, x.height = w;
    const m = x.getContext("2d"), y = m.createImageData(u, w), S = y.data;
    for (let v = 0; v < w; v++)
      for (let M = 0; M < u; M++) {
        const _ = (M + 0.5) * g, j = (v + 0.5) * b;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [ut, pt] = this._proj.translate(), yt = this._proj.scale(), lt = _ - ut, it = j - pt;
          if (lt * lt + it * it > yt * yt) continue;
        }
        const k = this._proj.invert([_, j]);
        if (!k) continue;
        const [G, Z] = k;
        if (!isFinite(G) || !isFinite(Z)) continue;
        const I = this._proj([G, Z]);
        if (I && (Math.abs(I[0] - _) > 1 || Math.abs(I[1] - j) > 1)) continue;
        const N = this._bgImageData ? this._bgImageData.width : 0, E = this._bgImageData ? this._bgImageData.height : 0, F = this._bgImageData ? this._bgImageData.data : null;
        let O = 15, Y = 23, A = 42;
        if (F) {
          const ut = Math.round((G + 180) / 360 * (N - 1)), pt = Math.round((90 - Z) / 180 * (E - 1));
          if (ut >= 0 && ut < N && pt >= 0 && pt < E) {
            const yt = (pt * N + ut) * 4;
            O = F[yt], Y = F[yt + 1], A = F[yt + 2];
          }
        }
        const z = (v * u + M) * 4, V = Sn(G, Z, n, i, o, h, c);
        if (isNaN(V)) {
          S[z] = O, S[z + 1] = Y, S[z + 2] = A, S[z + 3] = F ? 255 : 0;
          continue;
        }
        let q = (V - l) / d;
        s != null && s > 1 && (q = Math.floor(q * s) / s);
        const [J, Q, B] = a(Math.max(0, Math.min(1, q))), $ = p / 255;
        S[z] = Math.round(J * $ + O * (1 - $)), S[z + 1] = Math.round(Q * $ + Y * (1 - $)), S[z + 2] = Math.round(B * $ + A * (1 - $)), S[z + 3] = F ? 255 : p;
      }
    m.putImageData(y, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(x, 0, 0, this._w, this._h);
  }
  _storeField(t, n, i, a) {
    this._fieldData = {
      lons: t,
      lats: n,
      get: i.get,
      nlon: i.nlon,
      nlat: i.nlat,
      minV: i.minV,
      maxV: i.maxV,
      name: a.name ?? null,
      units: a.units ?? null
    };
  }
  _drop(t) {
    var n;
    (n = t.svgGroup) == null || n.remove();
  }
  _onMove(t) {
    if (!this._tip || !this._fieldData) return;
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, a = t.clientY - n.top;
    if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
      const [x, m] = this._proj.translate(), y = this._proj.scale(), S = i - x, v = a - m;
      if (S * S + v * v > y * y) {
        this._tip.style.display = "none";
        return;
      }
    }
    const r = this._proj.invert([i, a]);
    if (!r) {
      this._tip.style.display = "none";
      return;
    }
    const [s, o] = r;
    if (!isFinite(s) || !isFinite(o)) {
      this._tip.style.display = "none";
      return;
    }
    const h = this._proj([s, o]);
    if (h && (Math.abs(h[0] - i) > 1 || Math.abs(h[1] - a) > 1)) {
      this._tip.style.display = "none";
      return;
    }
    const c = this._fieldData, l = Sn(s, o, c.lons, c.lats, c.get, c.nlon, c.nlat);
    if (isNaN(l)) {
      this._tip.style.display = "none";
      return;
    }
    const f = Math.abs(c.maxV - c.minV) < 2 ? 3 : 2, d = l.toFixed(f) + (c.units ? ` ${c.units}` : ""), p = c.name ? `${c.name}: ${d}` : d;
    this._tip.textContent = `${p}
Lat ${o.toFixed(2)}°  Lon ${s.toFixed(2)}°`, this._tip.style.display = "block";
    let u = i + 14, w = a - 8;
    const g = this._tip.offsetWidth, b = this._tip.offsetHeight;
    u + g > this._w && (u = i - g - 8), w + b > this._h && (w = a - b), w < 0 && (w = 4), this._tip.style.left = `${u}px`, this._tip.style.top = `${w}px`;
  }
}
function Sn(e, t, n, i, a, r, s) {
  const o = (e - n[0]) / (n[r - 1] - n[0]), h = (t - i[0]) / (i[s - 1] - i[0]);
  if (o < 0 || o > 1 || h < 0 || h > 1) return NaN;
  const c = o * (r - 1), l = h * (s - 1), f = Math.max(0, Math.floor(c)), d = Math.min(f + 1, r - 1), p = Math.max(0, Math.floor(l)), u = Math.min(p + 1, s - 1), w = c - f, g = l - p, b = a(p, f), x = a(p, d), m = a(u, f), y = a(u, d);
  return isNaN(b) || isNaN(x) || isNaN(m) || isNaN(y) ? NaN : b * (1 - w) * (1 - g) + x * w * (1 - g) + m * (1 - w) * g + y * w * g;
}
function ze(e, t, n, i, a) {
  const r = e.length, s = t.length, h = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array) && !(n[0] instanceof Float64Array) ? (f, d) => n[f * r + d] : (f, d) => n[f][d];
  let c = i, l = a;
  if (c == null || l == null) {
    c = 1 / 0, l = -1 / 0;
    for (let f = 0; f < s; f++)
      for (let d = 0; d < r; d++) {
        const p = h(f, d);
        isNaN(p) || (p < c && (c = p), p > l && (l = p));
      }
  }
  return { get: h, nlon: r, nlat: s, minV: c ?? 0, maxV: l ?? 1 };
}
function xo(e, t, n, i, a) {
  const { get: r, nlon: s, nlat: o, minV: h, maxV: c } = ze(e, t, n, i, a), l = new Float32Array(o * s);
  for (let f = 0; f < o; f++)
    for (let d = 0; d < s; d++)
      l[f * s + d] = r(f, d);
  return { flat: l, nlon: s, nlat: o, minV: h, maxV: c };
}
function So(e, t, n, i) {
  const a = (t - 1) * i + 1, r = (n - 1) * i + 1, s = new Float32Array(a * r);
  for (let o = 0; o < a; o++) {
    const h = o / i, c = Math.min(Math.floor(h), t - 2), l = h - c;
    for (let f = 0; f < r; f++) {
      const d = f / i, p = Math.min(Math.floor(d), n - 2), u = d - p;
      s[o * r + f] = e[c * n + p] * (1 - u) * (1 - l) + e[c * n + (p + 1)] * u * (1 - l) + e[(c + 1) * n + p] * (1 - u) * l + e[(c + 1) * n + (p + 1)] * u * l;
    }
  }
  return { field: s, nlat: a, nlon: r };
}
function vo(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let a = 0; a < t; a++) {
    const r = [], s = n.length - 1;
    for (let o = 0; o < s; o++) {
      const [h, c] = n[o], [l, f] = n[o + 1];
      r.push([0.75 * h + 0.25 * l, 0.75 * c + 0.25 * f]), r.push([0.25 * h + 0.75 * l, 0.25 * c + 0.75 * f]);
    }
    i && r.push(r[0]), n = r;
  }
  return n;
}
const Go = 1145851988, Mo = 1179406420;
async function To(e) {
  const t = await Ca(e), n = new DataView(t);
  let i = 0;
  const a = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const r = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  if (i += 4, a !== Go)
    throw new Error(`unpackField: unexpected magic 0x${a.toString(16)} (expected TPLD)`);
  const o = Array.from(new Float32Array(t.slice(i, i + r * 4)));
  i += r * 4;
  const h = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const c = new Float32Array(t.slice(i, i + s * r * 4));
  i += s * r * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const f = JSON.parse(zn(new Uint8Array(t, i, l)));
  return { lons: o, lats: h, field: c, nlon: r, nlat: s, ...f };
}
async function Io(e) {
  const t = await Ca(e), n = new DataView(t);
  let i = 0;
  const a = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const r = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  i += 4;
  const o = n.getUint32(i, !0);
  if (i += 4, a !== Mo)
    throw new Error(`unpackFrames: unexpected magic 0x${a.toString(16)} (expected TPLF)`);
  const h = Array.from(new Float32Array(t.slice(i, i + r * 4)));
  i += r * 4;
  const c = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const f = new Uint8Array(t, i, l), d = [];
  let p = 0;
  for (let m = 0; m < o; m++) {
    const y = f[p] | f[p + 1] << 8;
    p += 2, d.push(zn(f.slice(p, p + y))), p += y;
  }
  i += l;
  const u = s * r, w = new Float32Array(t.slice(i, i + o * u * 4));
  i += o * u * 4;
  const g = n.getUint32(i, !0);
  i += 4;
  const b = JSON.parse(zn(new Uint8Array(t, i, g))), x = Array.from({ length: o }, (m, y) => ({
    field: w.subarray(y * u, (y + 1) * u),
    coord_value: d[y],
    frame: y
  }));
  return { lons: h, lats: c, nlon: r, nlat: s, frames: x, ...b };
}
async function Ca(e) {
  const t = typeof e == "string" ? (() => {
    const a = atob(e), r = new Uint8Array(a.length);
    for (let s = 0; s < a.length; s++) r[s] = a.charCodeAt(s);
    return r;
  })() : new Uint8Array(e.buffer ?? e), n = new DecompressionStream("gzip"), i = n.writable.getWriter();
  return i.write(t), i.close(), new Response(n.readable).arrayBuffer();
}
const zn = (e) => new TextDecoder().decode(e);
async function Uo(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const y = await fetch(e);
    if (!y.ok) throw new Error(`unpackGeoTiff: HTTP ${y.status} fetching ${e}`);
    i = await y.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const r = await (await n(i)).getImage(), s = r.getWidth(), o = r.getHeight(), [h, c, l, f] = r.getBoundingBox(), p = (await r.readRasters({ interleave: !1 }))[0], u = r.getGDALNoData(), w = (l - h) / s, g = (f - c) / o, b = Array.from({ length: s }, (y, S) => h + (S + 0.5) * w), x = Array.from({ length: o }, (y, S) => f - (S + 0.5) * g), m = new Float32Array(o * s);
  for (let y = 0; y < m.length; y++) {
    const S = p[y];
    m[y] = u !== null && S === u ? NaN : S;
  }
  return {
    lons: b,
    lats: x,
    field: m,
    nlon: s,
    nlat: o,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
function Co(e) {
  let t = 1 / 0, n = -1 / 0;
  const i = (a) => {
    a == null || Number.isNaN(a) || (a < t && (t = a), a > n && (n = a));
  };
  if (Array.isArray(e) && Array.isArray(e[0]))
    for (const a of e) for (const r of a) i(r);
  else
    for (let a = 0; a < e.length; a++) i(e[a]);
  return !Number.isFinite(t) || !Number.isFinite(n) ? [0, 1] : t === n ? [t - 1, n + 1] : [t, n];
}
const ko = {
  width: 220,
  height: 12,
  ticks: 5,
  orientation: "horizontal",
  // 'horizontal' | 'vertical'
  background: "rgba(0,0,0,0.55)",
  textColor: "#cbd5e1",
  fontSize: 11,
  // Tick label formatter: function(value) => string.  Overrides the
  // default fixed-decimal formatting (e.g. for hPa integers or compact K).
  format: null
};
class Do {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...ko, ...n }, this._build(), this.update(n);
  }
  _build() {
    const t = this._opts;
    this._el.namespaceURI, this._el.classList.add("tp-colorbar"), Object.assign(this._el.style, {
      display: "inline-flex",
      flexDirection: t.orientation === "vertical" ? "row" : "column",
      alignItems: "center",
      gap: "4px",
      pointerEvents: "none",
      background: t.background,
      padding: "6px 10px",
      borderRadius: "6px",
      border: "1px solid rgba(255,255,255,0.12)",
      font: `${t.fontSize}px/1.4 system-ui, sans-serif`,
      color: t.textColor
    }), this._canvas = document.createElement("canvas"), this._canvas.width = t.orientation === "vertical" ? t.height : t.width, this._canvas.height = t.orientation === "vertical" ? t.width : t.height, Object.assign(this._canvas.style, {
      borderRadius: "3px",
      border: "1px solid rgba(255,255,255,0.18)"
    }), this._el.appendChild(this._canvas), this._ticksEl = document.createElement("div"), Object.assign(this._ticksEl.style, {
      display: "flex",
      justifyContent: "space-between",
      width: t.orientation === "vertical" ? "auto" : `${t.width}px`,
      flexDirection: t.orientation === "vertical" ? "column-reverse" : "row",
      height: t.orientation === "vertical" ? `${t.width}px` : "auto",
      fontSize: `${t.fontSize - 1}px`
    }), this._el.appendChild(this._ticksEl), this._labelEl = document.createElement("div"), Object.assign(this._labelEl.style, {
      fontSize: `${t.fontSize}px`,
      letterSpacing: "0.02em",
      color: t.textColor,
      whiteSpace: "nowrap"
    }), this._el.appendChild(this._labelEl);
  }
  /**
   * Re-render the colorbar with new options.
   * @param {object} opts  any subset of constructor options
   */
  update(t = {}) {
    Object.assign(this._opts, t);
    const { cmap: n, vmin: i, vmax: a, label: r = "", ticks: s } = this._opts;
    if (n == null || i == null || a == null) return;
    const o = Jt(n), h = this._canvas.getContext("2d"), c = this._canvas.width, l = this._canvas.height;
    h.clearRect(0, 0, c, l);
    const f = this._opts.orientation !== "vertical", d = f ? c : l;
    for (let u = 0; u < d; u++) {
      const w = f ? u / (d - 1) : 1 - u / (d - 1), [g, b, x] = o(w);
      h.fillStyle = `rgb(${g},${b},${x})`, f ? h.fillRect(u, 0, 1, l) : h.fillRect(0, u, c, 1);
    }
    this._ticksEl.replaceChildren();
    const p = Math.abs(a - i) < 2 ? 2 : 1;
    for (let u = 0; u < s; u++) {
      const w = i + u / (s - 1) * (a - i), g = document.createElement("span");
      g.textContent = this._opts.format ? this._opts.format(w) : w.toFixed(p), this._ticksEl.appendChild(g);
    }
    this._labelEl.textContent = r, this._labelEl.style.display = r ? "block" : "none";
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
export {
  Do as Colorbar,
  jo as ColormapGroups,
  pn as Colormaps,
  Es as ContourLayer,
  Po as Features,
  Qr as FieldLayer,
  Ro as GeoMap,
  No as GeoSphere,
  yo as QuiverLayer,
  Co as fieldExtent,
  Jt as resolveColormap,
  To as unpackField,
  Io as unpackFrames,
  Uo as unpackGeoTiff
};
