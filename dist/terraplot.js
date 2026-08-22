var _n = (e) => {
  throw TypeError(e);
};
var Ke = (e, t, n) => t.has(e) || _n("Cannot " + n);
var T = (e, t, n) => (Ke(e, t, "read from private field"), n ? n.call(e) : t.get(e)), jt = (e, t, n) => t.has(e) ? _n("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), It = (e, t, n, i) => (Ke(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), ee = (e, t, n) => (Ke(e, t, "access private method"), n);
import * as q from "three";
import { Controls as sa, Vector3 as Gt, MOUSE as qt, TOUCH as Kt, Quaternion as Tn, Spherical as In, Vector2 as xt, Ray as oa, Plane as ca, MathUtils as la } from "three";
const Cn = { type: "change" }, vn = { type: "start" }, Fi = { type: "end" }, be = new oa(), Un = new ca(), ha = Math.cos(70 * la.DEG2RAD), et = new Gt(), ht = 2 * Math.PI, z = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, ze = 1e-6;
class fa extends sa {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = z.NONE, this.target = new Gt(), this.cursor = new Gt(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: qt.ROTATE, MIDDLE: qt.DOLLY, RIGHT: qt.PAN }, this.touches = { ONE: Kt.ROTATE, TWO: Kt.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new Gt(), this._lastQuaternion = new Tn(), this._lastTargetPosition = new Gt(), this._quat = new Tn().setFromUnitVectors(t.up, new Gt(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new In(), this._sphericalDelta = new In(), this._scale = 1, this._panOffset = new Gt(), this._rotateStart = new xt(), this._rotateEnd = new xt(), this._rotateDelta = new xt(), this._panStart = new xt(), this._panEnd = new xt(), this._panDelta = new xt(), this._dollyStart = new xt(), this._dollyEnd = new xt(), this._dollyDelta = new xt(), this._dollyDirection = new Gt(), this._mouse = new xt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = da.bind(this), this._onPointerDown = ua.bind(this), this._onPointerUp = pa.bind(this), this._onContextMenu = wa.bind(this), this._onMouseWheel = ba.bind(this), this._onKeyDown = ya.bind(this), this._onTouchStart = Ea.bind(this), this._onTouchMove = xa.bind(this), this._onMouseDown = ga.bind(this), this._onMouseMove = ma.bind(this), this._interceptControlDown = Sa.bind(this), this._interceptControlUp = Ga.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(Cn), this.update(), this.state = z.NONE;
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
    et.copy(n).sub(this.target), et.applyQuaternion(this._quat), this._spherical.setFromVector3(et), this.autoRotate && this.state === z.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, a = this.maxAzimuthAngle;
    isFinite(i) && isFinite(a) && (i < -Math.PI ? i += ht : i > Math.PI && (i -= ht), a < -Math.PI ? a += ht : a > Math.PI && (a -= ht), i <= a ? this._spherical.theta = Math.max(i, Math.min(a, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + a) / 2 ? Math.max(i, this._spherical.theta) : Math.min(a, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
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
        const f = o - s;
        this.object.position.addScaledVector(this._dollyDirection, f), this.object.updateMatrixWorld(), r = !!f;
      } else if (this.object.isOrthographicCamera) {
        const o = new Gt(this._mouse.x, this._mouse.y, 0);
        o.unproject(this.object);
        const f = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), r = f !== this.object.zoom;
        const c = new Gt(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(o), this.object.updateMatrixWorld(), s = et.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      s !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position) : (be.origin.copy(this.object.position), be.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(be.direction)) < ha ? this.object.lookAt(this.target) : (Un.setFromNormalAndCoplanarPoint(this.object.up, this.target), be.intersectPlane(Un, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const s = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), s !== this.object.zoom && (this.object.updateProjectionMatrix(), r = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, r || this._lastPosition.distanceToSquared(this.object.position) > ze || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > ze || this._lastTargetPosition.distanceToSquared(this.target) > ze ? (this.dispatchEvent(Cn), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? ht / 60 * this.autoRotateSpeed * t : ht / 60 / 60 * this.autoRotateSpeed;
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
    this._rotateLeft(ht * this._rotateDelta.x / n.clientHeight), this._rotateUp(ht * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(ht * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-ht * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(ht * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-ht * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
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
    this._rotateLeft(ht * this._rotateDelta.x / n.clientHeight), this._rotateUp(ht * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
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
    n === void 0 && (n = new xt(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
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
function ua(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function da(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function pa(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Fi), this.state = z.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function ga(e) {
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
    case qt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = z.DOLLY;
      break;
    case qt.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = z.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = z.ROTATE;
      }
      break;
    case qt.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = z.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = z.PAN;
      }
      break;
    default:
      this.state = z.NONE;
  }
  this.state !== z.NONE && this.dispatchEvent(vn);
}
function ma(e) {
  switch (this.state) {
    case z.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case z.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case z.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function ba(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== z.NONE || (e.preventDefault(), this.dispatchEvent(vn), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Fi));
}
function ya(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Ea(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case Kt.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = z.TOUCH_ROTATE;
          break;
        case Kt.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = z.TOUCH_PAN;
          break;
        default:
          this.state = z.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case Kt.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = z.TOUCH_DOLLY_PAN;
          break;
        case Kt.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = z.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = z.NONE;
      }
      break;
    default:
      this.state = z.NONE;
  }
  this.state !== z.NONE && this.dispatchEvent(vn);
}
function xa(e) {
  switch (this._trackPointer(e), this.state) {
    case z.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case z.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case z.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case z.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = z.NONE;
  }
}
function wa(e) {
  this.enabled !== !1 && e.preventDefault();
}
function Sa(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Ga(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function R(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
  return n;
}
function _(e) {
  return (t) => {
    const n = Math.max(0, Math.min(1, t)) * 255, i = Math.floor(n), a = n - i, r = Math.min(i + 1, 255);
    return [
      Math.round(e[i * 3] * (1 - a) + e[r * 3] * a),
      Math.round(e[i * 3 + 1] * (1 - a) + e[r * 3 + 1] * a),
      Math.round(e[i * 3 + 2] * (1 - a) + e[r * 3 + 2] * a)
    ];
  };
}
const Le = {
  algae: _(R("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: _(R("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: _(R("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: _(R("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: _(R("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: _(R("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: _(R("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: _(R("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: _(R("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: _(R("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: _(R("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: _(R("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: _(R("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: _(R("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: _(R("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: _(R("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: _(R("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: _(R("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: _(R("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: _(R("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: _(R("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: _(R("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: _(R("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: _(R("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: _(R("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: _(R("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: _(R("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: _(R("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: _(R("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: _(R("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: _(R("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: _(R("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: _(R("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: _(R("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: _(R("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: _(R("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: _(R("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: _(R("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: _(R("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: _(R("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: _(R("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: _(R("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: _(R("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: _(R("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function at(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function jn(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function vi(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function pe() {
}
var le = 0.7, Pe = 1 / le, Qt = "\\s*([+-]?\\d+)\\s*", he = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Ft = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", ka = /^#([0-9a-f]{3,8})$/, Ma = new RegExp(`^rgb\\(${Qt},${Qt},${Qt}\\)$`), Fa = new RegExp(`^rgb\\(${Ft},${Ft},${Ft}\\)$`), va = new RegExp(`^rgba\\(${Qt},${Qt},${Qt},${he}\\)$`), ja = new RegExp(`^rgba\\(${Ft},${Ft},${Ft},${he}\\)$`), Na = new RegExp(`^hsl\\(${he},${Ft},${Ft}\\)$`), Pa = new RegExp(`^hsla\\(${he},${Ft},${Ft},${he}\\)$`), Dn = {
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
jn(pe, Nn, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: Jn,
  // Deprecated! Use color.formatHex.
  formatHex: Jn,
  formatHex8: Ra,
  formatHsl: _a,
  formatRgb: Zn,
  toString: Zn
});
function Jn() {
  return this.rgb().formatHex();
}
function Ra() {
  return this.rgb().formatHex8();
}
function _a() {
  return ji(this).formatHsl();
}
function Zn() {
  return this.rgb().formatRgb();
}
function Nn(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = ka.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? On(t) : n === 3 ? new ut(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? ye(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? ye(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = Ma.exec(e)) ? new ut(t[1], t[2], t[3], 1) : (t = Fa.exec(e)) ? new ut(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = va.exec(e)) ? ye(t[1], t[2], t[3], t[4]) : (t = ja.exec(e)) ? ye(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = Na.exec(e)) ? An(t[1], t[2] / 100, t[3] / 100, 1) : (t = Pa.exec(e)) ? An(t[1], t[2] / 100, t[3] / 100, t[4]) : Dn.hasOwnProperty(e) ? On(Dn[e]) : e === "transparent" ? new ut(NaN, NaN, NaN, 0) : null;
}
function On(e) {
  return new ut(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function ye(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new ut(e, t, n, i);
}
function Ta(e) {
  return e instanceof pe || (e = Nn(e)), e ? (e = e.rgb(), new ut(e.r, e.g, e.b, e.opacity)) : new ut();
}
function Re(e, t, n, i) {
  return arguments.length === 1 ? Ta(e) : new ut(e, t, n, i ?? 1);
}
function ut(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
jn(ut, Re, vi(pe, {
  brighter(e) {
    return e = e == null ? Pe : Math.pow(Pe, e), new ut(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? le : Math.pow(le, e), new ut(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new ut(Yt(this.r), Yt(this.g), Yt(this.b), _e(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: Yn,
  // Deprecated! Use color.formatHex.
  formatHex: Yn,
  formatHex8: Ia,
  formatRgb: Hn,
  toString: Hn
}));
function Yn() {
  return `#${Ot(this.r)}${Ot(this.g)}${Ot(this.b)}`;
}
function Ia() {
  return `#${Ot(this.r)}${Ot(this.g)}${Ot(this.b)}${Ot((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Hn() {
  const e = _e(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${Yt(this.r)}, ${Yt(this.g)}, ${Yt(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function _e(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Yt(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Ot(e) {
  return e = Yt(e), (e < 16 ? "0" : "") + e.toString(16);
}
function An(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new St(e, t, n, i);
}
function ji(e) {
  if (e instanceof St) return new St(e.h, e.s, e.l, e.opacity);
  if (e instanceof pe || (e = Nn(e)), !e) return new St();
  if (e instanceof St) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, a = Math.min(t, n, i), r = Math.max(t, n, i), s = NaN, o = r - a, f = (r + a) / 2;
  return o ? (t === r ? s = (n - i) / o + (n < i) * 6 : n === r ? s = (i - t) / o + 2 : s = (t - n) / o + 4, o /= f < 0.5 ? r + a : 2 - r - a, s *= 60) : o = f > 0 && f < 1 ? 0 : s, new St(s, o, f, e.opacity);
}
function Ca(e, t, n, i) {
  return arguments.length === 1 ? ji(e) : new St(e, t, n, i ?? 1);
}
function St(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
jn(St, Ca, vi(pe, {
  brighter(e) {
    return e = e == null ? Pe : Math.pow(Pe, e), new St(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? le : Math.pow(le, e), new St(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, a = 2 * n - i;
    return new ut(
      qe(e >= 240 ? e - 240 : e + 120, a, i),
      qe(e, a, i),
      qe(e < 120 ? e + 240 : e - 120, a, i),
      this.opacity
    );
  },
  clamp() {
    return new St(Vn(this.h), Ee(this.s), Ee(this.l), _e(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = _e(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${Vn(this.h)}, ${Ee(this.s) * 100}%, ${Ee(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function Vn(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Ee(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function qe(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function Ua(e, t, n, i, a) {
  var r = e * e, s = r * e;
  return ((1 - 3 * e + 3 * r - s) * t + (4 - 6 * r + 3 * s) * n + (1 + 3 * e + 3 * r - 3 * s) * i + s * a) / 6;
}
function Da(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), a = e[i], r = e[i + 1], s = i > 0 ? e[i - 1] : 2 * a - r, o = i < t - 1 ? e[i + 2] : 2 * r - a;
    return Ua((n - i / t) * t, s, a, r, o);
  };
}
const Ni = (e) => () => e;
function Ja(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function Za(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function Oa(e) {
  return (e = +e) == 1 ? Pi : function(t, n) {
    return n - t ? Za(t, n, e) : Ni(isNaN(t) ? n : t);
  };
}
function Pi(e, t) {
  var n = t - e;
  return n ? Ja(e, n) : Ni(isNaN(e) ? t : e);
}
(function e(t) {
  var n = Oa(t);
  function i(a, r) {
    var s = n((a = Re(a)).r, (r = Re(r)).r), o = n(a.g, r.g), f = n(a.b, r.b), c = Pi(a.opacity, r.opacity);
    return function(l) {
      return a.r = s(l), a.g = o(l), a.b = f(l), a.opacity = c(l), a + "";
    };
  }
  return i.gamma = e, i;
})(1);
function Ya(e) {
  return function(t) {
    var n = t.length, i = new Array(n), a = new Array(n), r = new Array(n), s, o;
    for (s = 0; s < n; ++s)
      o = Re(t[s]), i[s] = o.r || 0, a[s] = o.g || 0, r[s] = o.b || 0;
    return i = e(i), a = e(a), r = e(r), o.opacity = 1, function(f) {
      return o.r = i(f), o.g = a(f), o.b = r(f), o + "";
    };
  };
}
var Ha = Ya(Da);
const Et = (e) => Ha(e[e.length - 1]);
var Aa = new Array(3).concat(
  "d8b365f5f5f55ab4ac",
  "a6611adfc27d80cdc1018571",
  "a6611adfc27df5f5f580cdc1018571",
  "8c510ad8b365f6e8c3c7eae55ab4ac01665e",
  "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e",
  "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e",
  "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e",
  "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30",
  "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30"
).map(at);
const Wn = Et(Aa);
var Va = new Array(3).concat(
  "ef8a62f7f7f767a9cf",
  "ca0020f4a58292c5de0571b0",
  "ca0020f4a582f7f7f792c5de0571b0",
  "b2182bef8a62fddbc7d1e5f067a9cf2166ac",
  "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac",
  "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac",
  "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac",
  "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061",
  "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061"
).map(at);
const Kn = Et(Va);
var Wa = new Array(3).concat(
  "fc8d59ffffbf91bfdb",
  "d7191cfdae61abd9e92c7bb6",
  "d7191cfdae61ffffbfabd9e92c7bb6",
  "d73027fc8d59fee090e0f3f891bfdb4575b4",
  "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4",
  "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4",
  "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4",
  "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695",
  "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695"
).map(at);
const zn = Et(Wa);
var Ka = new Array(3).concat(
  "fc8d59ffffbf99d594",
  "d7191cfdae61abdda42b83ba",
  "d7191cfdae61ffffbfabdda42b83ba",
  "d53e4ffc8d59fee08be6f59899d5943288bd",
  "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd",
  "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd",
  "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd",
  "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2",
  "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2"
).map(at);
const Ln = Et(Ka);
var za = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(at);
const La = Et(za);
var qa = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(at);
const Qa = Et(qa);
var Xa = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(at);
const Ba = Et(Xa);
var $a = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(at);
const tr = Et($a);
var er = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(at);
const nr = Et(er);
var ir = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(at);
const ar = Et(ir);
var rr = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(at);
const sr = Et(rr);
var or = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(at);
const cr = Et(or);
function Ae(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const lr = Ae(at("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var hr = Ae(at("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), fr = Ae(at("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), ur = Ae(at("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function Ri(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function it(e) {
  return (t) => Ri(e(Math.max(0, Math.min(1, t))));
}
function xe(e) {
  return (t) => Ri(e(1 - Math.max(0, Math.min(1, t))));
}
const Qe = {
  // Perceptually uniform sequential
  viridis: it(lr),
  plasma: it(ur),
  inferno: it(fr),
  magma: it(hr),
  // Diverging — most useful for anomalies
  RdYlBu: it(zn),
  RdYlBu_r: xe(zn),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: it(Kn),
  RdBu_r: xe(Kn),
  BrBG: it(Wn),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: xe(Wn),
  Spectral: it(Ln),
  Spectral_r: xe(Ln),
  // Sequential multi-hue
  BuPu: it(La),
  YlGnBu: it(tr),
  // good for precip
  PuBuGn: it(Ba),
  // good for SST
  OrRd: it(Qa),
  YlOrRd: it(nr),
  Blues: it(ar),
  Greens: it(sr),
  Greys: it(cr)
  // cloud cover, wind speed
}, Vs = [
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
function Ct(e) {
  if (typeof e == "function") return e;
  if (typeof e == "string") {
    if (Qe[e]) return Qe[e];
    if (Le[e]) return Le[e];
    const t = [...Object.keys(Qe), ...Object.keys(Le)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
const ne = 1024, ie = 512;
class dr {
  constructor(t, n, i, a, r) {
    const {
      cmap: s = "viridis",
      alpha: o = 0.7,
      levels: f = null,
      // null = smooth (pcolormesh), integer = banded (contourf)
      vmin: c = null,
      vmax: l = null,
      zorder: h = 0
    } = a, u = Ct(s), p = pr(t, n, i, { colorFn: u, alpha: o, levels: f, vmin: c, vmax: l }), d = r * (1.003 + h * 2e-3);
    this.mesh = new q.Mesh(
      new q.SphereGeometry(d, 72, 36),
      new q.MeshBasicMaterial({ map: p, transparent: !0, depthWrite: !1 })
    ), this._texture = p;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function pr(e, t, n, { colorFn: i, alpha: a, levels: r, vmin: s, vmax: o }) {
  const f = e.length, c = t.length, h = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array || n[0] instanceof Float64Array) ? (S, G) => n[S * f + G] : (S, G) => n[S][G];
  let u = s, p = o;
  if (u == null || p == null) {
    u = 1 / 0, p = -1 / 0;
    for (let S = 0; S < c; S++)
      for (let G = 0; G < f; G++) {
        const M = h(S, G);
        !isNaN(M) && M < u && (u = M), !isNaN(M) && M > p && (p = M);
      }
  }
  const d = p - u || 1, b = t[c - 1] > t[0], m = document.createElement("canvas");
  m.width = ne, m.height = ie;
  const y = m.getContext("2d"), w = y.createImageData(ne, ie), g = w.data, E = Math.round(Math.max(0, Math.min(1, a)) * 255);
  for (let S = 0; S < ie; S++)
    for (let G = 0; G < ne; G++) {
      const M = e[0] + G / ne * (e[f - 1] - e[0]), v = b ? t[c - 1] - S / ie * (t[c - 1] - t[0]) : t[0] - S / ie * (t[0] - t[c - 1]), N = (M - e[0]) / (e[f - 1] - e[0]), F = b ? (v - t[0]) / (t[c - 1] - t[0]) : (t[0] - v) / (t[0] - t[c - 1]), k = N * (f - 1), H = F * (c - 1), I = Math.max(0, Math.floor(k)), P = Math.min(I + 1, f - 1), x = Math.max(0, Math.floor(H)), j = Math.min(x + 1, c - 1), J = k - I, A = H - x, Z = h(x, I), V = h(x, P), K = h(j, I), L = h(j, P), Y = (S * ne + G) * 4;
      if (isNaN(Z) || isNaN(V) || isNaN(K) || isNaN(L)) {
        g[Y + 3] = 0;
        continue;
      }
      let Q = (Z * (1 - J) * (1 - A) + V * J * (1 - A) + K * (1 - J) * A + L * J * A - u) / d;
      r != null && r > 1 && (Q = Math.floor(Q * r) / r);
      const [$, ct, lt] = i(Math.max(0, Math.min(1, Q)));
      g[Y] = $, g[Y + 1] = ct, g[Y + 2] = lt, g[Y + 3] = E;
    }
  return y.putImageData(w, 0, 0), new q.CanvasTexture(m);
}
function gr(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function mr(e, t) {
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
class Ht {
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
const br = Math.sqrt(50), yr = Math.sqrt(10), Er = Math.sqrt(2);
function Te(e, t, n) {
  const i = (t - e) / Math.max(0, n), a = Math.floor(Math.log10(i)), r = i / Math.pow(10, a), s = r >= br ? 10 : r >= yr ? 5 : r >= Er ? 2 : 1;
  let o, f, c;
  return a < 0 ? (c = Math.pow(10, -a) / s, o = Math.round(e * c), f = Math.round(t * c), o / c < e && ++o, f / c > t && --f, c = -c) : (c = Math.pow(10, a) * s, o = Math.round(e / c), f = Math.round(t / c), o * c < e && ++o, f * c > t && --f), f < o && 0.5 <= n && n < 2 ? Te(e, t, n * 2) : [o, f, c];
}
function xr(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [a, r, s] = i ? Te(t, e, n) : Te(e, t, n);
  if (!(r >= a)) return [];
  const o = r - a + 1, f = new Array(o);
  if (i)
    if (s < 0) for (let c = 0; c < o; ++c) f[c] = (r - c) / -s;
    else for (let c = 0; c < o; ++c) f[c] = (r - c) * s;
  else if (s < 0) for (let c = 0; c < o; ++c) f[c] = (a + c) / -s;
  else for (let c = 0; c < o; ++c) f[c] = (a + c) * s;
  return f;
}
function wr(e, t, n) {
  return t = +t, e = +e, n = +n, Te(e, t, n)[2];
}
function Sr(e, t, n) {
  let i;
  for (; ; ) {
    const a = wr(e, t, n);
    if (a === i || a === 0 || !isFinite(a))
      return [e, t];
    a > 0 ? (e = Math.floor(e / a) * a, t = Math.ceil(t / a) * a) : a < 0 && (e = Math.ceil(e * a) / a, t = Math.floor(t * a) / a), i = a;
  }
}
function Gr(e) {
  return Math.max(1, Math.ceil(Math.log(gr(e)) / Math.LN2) + 1);
}
function* kr(e) {
  for (const t of e)
    yield* t;
}
function _i(e) {
  return Array.from(kr(e));
}
function zt(e, t, n) {
  e = +e, t = +t, n = (a = arguments.length) < 2 ? (t = e, e = 0, 1) : a < 3 ? 1 : +n;
  for (var i = -1, a = Math.max(0, Math.ceil((t - e) / n)) | 0, r = new Array(a); ++i < a; )
    r[i] = e + i * n;
  return r;
}
var Mr = Array.prototype, Fr = Mr.slice;
function vr(e, t) {
  return e - t;
}
function jr(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const qn = (e) => () => e;
function Nr(e, t) {
  for (var n = -1, i = t.length, a; ++n < i; ) if (a = Pr(e, t[n])) return a;
  return 0;
}
function Pr(e, t) {
  for (var n = t[0], i = t[1], a = -1, r = 0, s = e.length, o = s - 1; r < s; o = r++) {
    var f = e[r], c = f[0], l = f[1], h = e[o], u = h[0], p = h[1];
    if (Rr(f, h, t)) return 0;
    l > i != p > i && n < (u - c) * (i - l) / (p - l) + c && (a = -a);
  }
  return a;
}
function Rr(e, t, n) {
  var i;
  return _r(e, t, n) && Tr(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function _r(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function Tr(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function Ir() {
}
var Nt = [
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
function Ti() {
  var e = 1, t = 1, n = Gr, i = f;
  function a(c) {
    var l = n(c);
    if (Array.isArray(l))
      l = l.slice().sort(vr);
    else {
      const h = mr(c, Cr);
      for (l = xr(...Sr(h[0], h[1], l), l); l[l.length - 1] >= h[1]; ) l.pop();
      for (; l[1] < h[0]; ) l.shift();
    }
    return l.map((h) => r(c, h));
  }
  function r(c, l) {
    const h = l == null ? NaN : +l;
    if (isNaN(h)) throw new Error(`invalid value: ${l}`);
    var u = [], p = [];
    return s(c, h, function(d) {
      i(d, c, h), jr(d) > 0 ? u.push([d]) : p.push(d);
    }), p.forEach(function(d) {
      for (var b = 0, m = u.length, y; b < m; ++b)
        if (Nr((y = u[b])[0], d) !== -1) {
          y.push(d);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: l,
      coordinates: u
    };
  }
  function s(c, l, h) {
    var u = new Array(), p = new Array(), d, b, m, y, w, g;
    for (d = b = -1, y = Zt(c[0], l), Nt[y << 1].forEach(E); ++d < e - 1; )
      m = y, y = Zt(c[d + 1], l), Nt[m | y << 1].forEach(E);
    for (Nt[y << 0].forEach(E); ++b < t - 1; ) {
      for (d = -1, y = Zt(c[b * e + e], l), w = Zt(c[b * e], l), Nt[y << 1 | w << 2].forEach(E); ++d < e - 1; )
        m = y, y = Zt(c[b * e + e + d + 1], l), g = w, w = Zt(c[b * e + d + 1], l), Nt[m | y << 1 | w << 2 | g << 3].forEach(E);
      Nt[y | w << 3].forEach(E);
    }
    for (d = -1, w = c[b * e] >= l, Nt[w << 2].forEach(E); ++d < e - 1; )
      g = w, w = Zt(c[b * e + d + 1], l), Nt[w << 2 | g << 3].forEach(E);
    Nt[w << 3].forEach(E);
    function E(S) {
      var G = [S[0][0] + d, S[0][1] + b], M = [S[1][0] + d, S[1][1] + b], v = o(G), N = o(M), F, k;
      (F = p[v]) ? (k = u[N]) ? (delete p[F.end], delete u[k.start], F === k ? (F.ring.push(M), h(F.ring)) : u[F.start] = p[k.end] = { start: F.start, end: k.end, ring: F.ring.concat(k.ring) }) : (delete p[F.end], F.ring.push(M), p[F.end = N] = F) : (F = u[N]) ? (k = p[v]) ? (delete u[F.start], delete p[k.end], F === k ? (F.ring.push(M), h(F.ring)) : u[k.start] = p[F.end] = { start: k.start, end: F.end, ring: k.ring.concat(F.ring) }) : (delete u[F.start], F.ring.unshift(G), u[F.start = v] = F) : u[v] = p[N] = { start: v, end: N, ring: [G, M] };
    }
  }
  function o(c) {
    return c[0] * 2 + c[1] * (e + 1) * 4;
  }
  function f(c, l, h) {
    c.forEach(function(u) {
      var p = u[0], d = u[1], b = p | 0, m = d | 0, y = Xe(l[m * e + b]);
      p > 0 && p < e && b === p && (u[0] = Qn(p, Xe(l[m * e + b - 1]), y, h)), d > 0 && d < t && m === d && (u[1] = Qn(d, Xe(l[(m - 1) * e + b]), y, h));
    });
  }
  return a.contour = r, a.size = function(c) {
    if (!arguments.length) return [e, t];
    var l = Math.floor(c[0]), h = Math.floor(c[1]);
    if (!(l >= 0 && h >= 0)) throw new Error("invalid size");
    return e = l, t = h, a;
  }, a.thresholds = function(c) {
    return arguments.length ? (n = typeof c == "function" ? c : Array.isArray(c) ? qn(Fr.call(c)) : qn(c), a) : n;
  }, a.smooth = function(c) {
    return arguments.length ? (i = c ? f : Ir, a) : i === f;
  }, a;
}
function Cr(e) {
  return isFinite(e) ? e : NaN;
}
function Zt(e, t) {
  return e == null ? !1 : +e >= t;
}
function Xe(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function Qn(e, t, n, i) {
  const a = i - t, r = n - t, s = isFinite(a) || isFinite(r) ? a / r : Math.sign(a) / Math.sign(r);
  return isNaN(s) ? e : e + s - 0.5;
}
class Ur {
  constructor(t, n, i, a, r) {
    const {
      levels: s = 8,
      cmap: o = null,
      color: f = "#ffffff",
      alpha: c = 0.9,
      vmin: l = null,
      vmax: h = null,
      zorder: u = 1,
      smoothFactor: p = 4,
      // bilinear upsample before contouring (1 = off)
      chaikin: d = 2
      // corner-cutting iterations on output rings (0 = off)
    } = a;
    let b = t.length, m = n.length;
    const y = r * (1.006 + u * 1e-3);
    let w = Zr(i, m, b);
    p > 1 && ({ field: w, nlat: m, nlon: b } = Dr(w, m, b, p));
    let g = l, E = h;
    if (g == null || E == null) {
      g = 1 / 0, E = -1 / 0;
      for (let x = 0; x < w.length; x++)
        isNaN(w[x]) || (w[x] < g && (g = w[x]), w[x] > E && (E = w[x]));
    }
    const S = E - g || 1, G = Array.isArray(s) ? s : Array.from({ length: s }, (x, j) => g + (j + 0.5) / s * S), v = Ti().size([b, m]).thresholds(G)(w), N = o ? Ct(o) : null, F = n[n.length - 1] - n[0], k = t[t.length - 1] - t[0], H = [], I = [];
    for (const x of v) {
      const j = (x.value - g) / S, [J, A, Z] = N ? N(Math.max(0, Math.min(1, j))) : Or(f), V = J / 255, K = A / 255, L = Z / 255;
      for (const Y of x.coordinates)
        for (const X of Y) {
          const Q = d > 0 ? Jr(X, d) : X;
          for (let $ = 0; $ < Q.length - 1; $++) {
            const [ct, lt] = Q[$], [dt, rt] = Q[$ + 1], nt = 0.01;
            if (ct < nt && dt < nt || ct > b - 1 - nt && dt > b - 1 - nt || lt < nt && rt < nt || lt > m - 1 - nt && rt > m - 1 - nt)
              continue;
            const Tt = t[0] + ct / (b - 1) * k, $t = n[0] + lt / (m - 1) * F, te = t[0] + dt / (b - 1) * k, me = n[0] + rt / (m - 1) * F;
            Math.abs(te - Tt) > 180 || (H.push(...Xn($t, Tt, y), ...Xn(me, te, y)), I.push(V, K, L, V, K, L));
          }
        }
    }
    const P = new q.BufferGeometry();
    P.setAttribute("position", new q.Float32BufferAttribute(H, 3)), P.setAttribute("color", new q.Float32BufferAttribute(I, 3)), this.mesh = new q.LineSegments(
      P,
      new q.LineBasicMaterial({ vertexColors: !0, transparent: c < 1, opacity: c })
    ), this._geo = P, this._mat = this.mesh.material;
  }
  dispose() {
    this._geo.dispose(), this._mat.dispose();
  }
}
function Dr(e, t, n, i) {
  const a = (t - 1) * i + 1, r = (n - 1) * i + 1, s = new Float32Array(a * r);
  for (let o = 0; o < a; o++) {
    const f = o / i, c = Math.min(Math.floor(f), t - 2), l = f - c;
    for (let h = 0; h < r; h++) {
      const u = h / i, p = Math.min(Math.floor(u), n - 2), d = u - p;
      s[o * r + h] = e[c * n + p] * (1 - d) * (1 - l) + e[c * n + (p + 1)] * d * (1 - l) + e[(c + 1) * n + p] * (1 - d) * l + e[(c + 1) * n + (p + 1)] * d * l;
    }
  }
  return { field: s, nlat: a, nlon: r };
}
function Jr(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let a = 0; a < t; a++) {
    const r = [], s = n.length - 1;
    for (let o = 0; o < s; o++) {
      const [f, c] = n[o], [l, h] = n[o + 1];
      r.push([0.75 * f + 0.25 * l, 0.75 * c + 0.25 * h]), r.push([0.25 * f + 0.75 * l, 0.25 * c + 0.75 * h]);
    }
    i && r.push(r[0]), n = r;
  }
  return n;
}
function Zr(e, t, n) {
  if (!Array.isArray(e[0]) && !(e[0] instanceof Float32Array) && !(e[0] instanceof Float64Array)) return e instanceof Float32Array ? e : new Float32Array(e);
  const a = new Float32Array(t * n);
  for (let r = 0; r < t; r++)
    for (let s = 0; s < n; s++)
      a[r * n + s] = e[r][s];
  return a;
}
function Xn(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), a = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(a),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(a)
  ];
}
function Or(e) {
  const t = e.replace("#", "");
  return [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4, 6), 16)];
}
const Ws = {
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers"
}, Be = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", Ii = {
  coastlines: `${Be}/ne_110m_coastline.geojson`,
  borders: `${Be}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${Be}/ne_110m_rivers_lake_centerlines.geojson`
}, Pt = 100, Yr = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !0,
  autoRotateSpeed: 0.5
};
var st, gt, wt, ft, Rt, He, de, Jt, sn, on;
class Ks {
  constructor(t, n = {}) {
    jt(this, Jt);
    jt(this, st);
    jt(this, gt);
    jt(this, wt);
    jt(this, ft);
    jt(this, Rt, []);
    // { id, type, layer }
    jt(this, He, []);
    jt(this, de, null);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    const a = { ...Yr, ...n };
    It(this, wt, new q.WebGLRenderer({ antialias: !0 })), T(this, wt).setPixelRatio(window.devicePixelRatio), T(this, wt).setSize(i.clientWidth, i.clientHeight), i.appendChild(T(this, wt).domElement), It(this, st, new q.Scene()), T(this, st).background = new q.Color(a.background), It(this, gt, new q.PerspectiveCamera(50, i.clientWidth / i.clientHeight, 0.1, 5e4)), T(this, gt).position.z = Pt * 2.5, T(this, st).add(new q.AmbientLight(16777215, 0.85));
    const r = new q.DirectionalLight(16777215, 0.6);
    r.position.set(300, 200, 300), T(this, st).add(r);
    let s = a.globeTexture, o = a.bumpTexture;
    a.earthSurface === "satellite" ? (s = "https://unpkg.com/three-globe/example/img/earth-night.jpg", o = "https://unpkg.com/three-globe/example/img/earth-topology.png") : a.earthSurface === "shaded_relief" || a.earthSurface === "stock" ? (s = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", o = "https://unpkg.com/three-globe/example/img/earth-topology.png") : a.earthSurface === "outline" ? (s = "#0f172a", o = "none") : a.earthSurface && (a.earthSurface.startsWith("http") || a.earthSurface.startsWith("/") || a.earthSurface.startsWith(".")) && (s = a.earthSurface);
    const f = new q.TextureLoader(), c = new q.SphereGeometry(Pt, 72, 36), l = {
      specular: new q.Color(2236962),
      shininess: 8
    };
    s && s.startsWith("#") ? l.color = new q.Color(s) : s && s !== "none" ? (l.map = f.load(s), o && o !== "none" && (l.bumpMap = f.load(o), l.bumpScale = 0.5)) : l.color = new q.Color("#0b0f19");
    const h = new q.MeshPhongMaterial(l);
    T(this, st).add(new q.Mesh(c, h)), It(this, ft, new fa(T(this, gt), T(this, wt).domElement)), T(this, ft).autoRotate = a.autoRotate, T(this, ft).autoRotateSpeed = a.autoRotateSpeed, T(this, ft).enableDamping = !0, T(this, ft).dampingFactor = 0.05, T(this, ft).minDistance = Pt * 1.15, T(this, ft).maxDistance = Pt * 6, new ResizeObserver(() => {
      const p = i.clientWidth, d = i.clientHeight;
      T(this, gt).aspect = p / d, T(this, gt).updateProjectionMatrix(), T(this, wt).setSize(p, d);
    }).observe(i), ee(this, Jt, sn).call(this);
  }
  // ── Camera ──────────────────────────────────────────────────────────────────
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    const a = (90 - t) * (Math.PI / 180), r = (n + 180) * (Math.PI / 180), s = Pt * i;
    return T(this, gt).position.set(
      -s * Math.sin(a) * Math.cos(r),
      s * Math.cos(a),
      s * Math.sin(a) * Math.sin(r)
    ), T(this, gt).lookAt(0, 0, 0), T(this, ft).update(), this;
  }
  setAutoRotate(t) {
    return T(this, ft).autoRotate = t, this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  /**
   * Smooth gradient field — equivalent to ax.pcolormesh() in cartopy.
   * lons: 1D array  [-180 … 180]
   * lats: 1D array  [90 … -90] or [-90 … 90]
   * field: 2D array field[j][i] or flat TypedArray (row-major, lat-major)
   */
  pcolormesh(t, n, i, a = {}) {
    return ee(this, Jt, on).call(this, "pcolormesh", t, n, i, { ...a, levels: null });
  }
  /**
   * Discrete banded contour fill — equivalent to ax.contourf() in cartopy.
   * Same signature as pcolormesh; options.levels controls number of bands (default 12).
   */
  contourf(t, n, i, a = {}) {
    const r = a.levels ?? 12;
    return ee(this, Jt, on).call(this, "contourf", t, n, i, { ...a, levels: r });
  }
  /**
   * Contour isolines — equivalent to ax.contour() in cartopy.
   * options.levels: number of levels or explicit threshold array (default 8)
   * options.cmap:   colormap for level colors (overrides options.color)
   * options.color:  single color for all lines (default '#ffffff')
   */
  contour(t, n, i, a = {}) {
    const r = new Ur(t, n, i, a, Pt);
    T(this, st).add(r.mesh);
    const s = `contour_${Date.now()}`;
    return T(this, Rt).push({ id: s, type: "contour", layer: r }), s;
  }
  // ── Feature lines ────────────────────────────────────────────────────────────
  /**
   * Add a geographic feature (coastlines, borders).
   * Equivalent to ax.add_feature(cartopy.feature.COASTLINES).
   */
  addFeature(t, n = {}) {
    const { color: i = "#ffffff", linewidth: a = 0.6, opacity: r = 0.7, url: s = null } = n, o = s ?? Ii[t];
    return o ? (fetch(o).then((f) => f.json()).then((f) => {
      const c = Hr(f, Pt * 1.001), l = new q.LineBasicMaterial({
        color: i,
        opacity: r,
        transparent: r < 1,
        linewidth: a
        // only works on WebGL2 with certain extensions
      }), h = new q.LineSegments(c, l);
      T(this, st).add(h), T(this, He).push(h);
    }).catch((f) => console.warn("terraplot: failed to load feature", t, f)), this) : (console.warn(`terraplot: unknown feature "${t}"`), this);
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
    let f, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, f = t.frames) : f = t;
    let h = 0, u = !1, p = null;
    const d = (E) => {
      const S = f[E], G = c ?? S.lons, M = l ?? S.lats;
      this.clear(i), this[i](G, M, S.field, s), o == null || o(E, S);
    }, b = () => {
      d(h), h = (h + 1) % f.length, !r && h === 0 && y();
    }, m = () => {
      u || (u = !0, b(), p = setInterval(b, a));
    }, y = () => {
      u = !1, clearInterval(p);
    }, w = () => {
      y(), h = 0, this.clear(i);
    }, g = (E) => {
      h = Math.max(0, Math.min(f.length - 1, E)), d(h);
    };
    return m(), { play: m, pause: y, stop: w, seek: g, get frame() {
      return h;
    } };
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  /** Remove all layers of a given type ('pcolormesh', 'contourf', 'contour') or by id. */
  clear(t) {
    return It(this, Rt, T(this, Rt).filter(({ id: n, type: i, layer: a }) => n === t || i === t ? (T(this, st).remove(a.mesh), a.dispose(), !1) : !0)), this;
  }
  clearAll() {
    for (const { layer: t } of T(this, Rt))
      T(this, st).remove(t.mesh), t.dispose();
    return It(this, Rt, []), this;
  }
  dispose() {
    cancelAnimationFrame(T(this, de)), this.clearAll(), T(this, wt).dispose();
  }
  // Expose for advanced Three.js usage
  get scene() {
    return T(this, st);
  }
  get camera() {
    return T(this, gt);
  }
  get controls() {
    return T(this, ft);
  }
  get globeRadius() {
    return Pt;
  }
}
st = new WeakMap(), gt = new WeakMap(), wt = new WeakMap(), ft = new WeakMap(), Rt = new WeakMap(), He = new WeakMap(), de = new WeakMap(), Jt = new WeakSet(), sn = function() {
  It(this, de, requestAnimationFrame(() => ee(this, Jt, sn).call(this))), T(this, ft).update(), T(this, wt).render(T(this, st), T(this, gt));
}, on = function(t, n, i, a, r) {
  const s = new dr(n, i, a, r, Pt);
  T(this, st).add(s.mesh);
  const o = `${t}_${Date.now()}`;
  return T(this, Rt).push({ id: o, type: t, layer: s }), o;
};
function Bn(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), a = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(a),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(a)
  ];
}
function Hr(e, t) {
  const n = [], i = (s) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [f, c] = s[o], [l, h] = s[o + 1];
      n.push(...Bn(c, f, t)), n.push(...Bn(h, l, t));
    }
  }, a = (s) => {
    s && (s.type === "Polygon" ? s.coordinates.forEach(i) : s.type === "MultiPolygon" ? s.coordinates.forEach((o) => o.forEach(i)) : s.type === "LineString" ? i(s.coordinates) : s.type === "MultiLineString" && s.coordinates.forEach(i));
  };
  e.type === "FeatureCollection" ? e.features.forEach((s) => a(s.geometry)) : e.type === "Feature" ? a(e.geometry) : a(e);
  const r = new q.BufferGeometry();
  return r.setAttribute("position", new q.Float32BufferAttribute(n, 3)), r;
}
var C = 1e-6, U = Math.PI, tt = U / 2, $n = U / 4, pt = U * 2, ot = 180 / U, B = U / 180, W = Math.abs, ge = Math.atan, Dt = Math.atan2, O = Math.cos, we = Math.ceil, Ar = Math.exp, cn = Math.log, $e = Math.pow, D = Math.sin, Ut = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, yt = Math.sqrt, Ci = Math.tan;
function Vr(e) {
  return e > 1 ? 0 : e < -1 ? U : Math.acos(e);
}
function vt(e) {
  return e > 1 ? tt : e < -1 ? -tt : Math.asin(e);
}
function bt() {
}
function Ie(e, t) {
  e && ei.hasOwnProperty(e.type) && ei[e.type](e, t);
}
var ti = {
  Feature: function(e, t) {
    Ie(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, a = n.length; ++i < a; ) Ie(n[i].geometry, t);
  }
}, ei = {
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
    ln(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, a = n.length; ++i < a; ) ln(n[i], t, 0);
  },
  Polygon: function(e, t) {
    ni(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, a = n.length; ++i < a; ) ni(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, a = n.length; ++i < a; ) Ie(n[i], t);
  }
};
function ln(e, t, n) {
  var i = -1, a = e.length - n, r;
  for (t.lineStart(); ++i < a; ) r = e[i], t.point(r[0], r[1], r[2]);
  t.lineEnd();
}
function ni(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) ln(e[n], t, 1);
  t.polygonEnd();
}
function Wt(e, t) {
  e && ti.hasOwnProperty(e.type) ? ti[e.type](e, t) : Ie(e, t);
}
function hn(e) {
  return [Dt(e[1], e[0]), vt(e[2])];
}
function Xt(e) {
  var t = e[0], n = e[1], i = O(n);
  return [i * O(t), i * D(t), D(n)];
}
function Se(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Ce(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function tn(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function Ge(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function fn(e) {
  var t = yt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function un(e, t) {
  function n(i, a) {
    return i = e(i, a), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, a) {
    return i = t.invert(i, a), i && e.invert(i[0], i[1]);
  }), n;
}
function dn(e, t) {
  return W(e) > U && (e -= Math.round(e / pt) * pt), [e, t];
}
dn.invert = dn;
function Ui(e, t, n) {
  return (e %= pt) ? t || n ? un(ai(e), ri(t, n)) : ai(e) : t || n ? ri(t, n) : dn;
}
function ii(e) {
  return function(t, n) {
    return t += e, W(t) > U && (t -= Math.round(t / pt) * pt), [t, n];
  };
}
function ai(e) {
  var t = ii(e);
  return t.invert = ii(-e), t;
}
function ri(e, t) {
  var n = O(e), i = D(e), a = O(t), r = D(t);
  function s(o, f) {
    var c = O(f), l = O(o) * c, h = D(o) * c, u = D(f), p = u * n + l * i;
    return [
      Dt(h * a - p * r, l * n - u * i),
      vt(p * a + h * r)
    ];
  }
  return s.invert = function(o, f) {
    var c = O(f), l = O(o) * c, h = D(o) * c, u = D(f), p = u * a - h * r;
    return [
      Dt(h * a + u * r, l * n + p * i),
      vt(p * n - l * i)
    ];
  }, s;
}
function Wr(e) {
  e = Ui(e[0] * B, e[1] * B, e.length > 2 ? e[2] * B : 0);
  function t(n) {
    return n = e(n[0] * B, n[1] * B), n[0] *= ot, n[1] *= ot, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * B, n[1] * B), n[0] *= ot, n[1] *= ot, n;
  }, t;
}
function Kr(e, t, n, i, a, r) {
  if (n) {
    var s = O(t), o = D(t), f = i * n;
    a == null ? (a = t + i * pt, r = t - f / 2) : (a = si(s, a), r = si(s, r), (i > 0 ? a < r : a > r) && (a += i * pt));
    for (var c, l = a; i > 0 ? l > r : l < r; l -= f)
      c = hn([s, -o * O(l), -o * D(l)]), e.point(c[0], c[1]);
  }
}
function si(e, t) {
  t = Xt(t), t[0] -= e, fn(t);
  var n = Vr(-t[1]);
  return ((-t[2] < 0 ? -n : n) + pt - C) % pt;
}
function Di() {
  var e = [], t;
  return {
    point: function(n, i, a) {
      t.push([n, i, a]);
    },
    lineStart: function() {
      e.push(t = []);
    },
    lineEnd: bt,
    rejoin: function() {
      e.length > 1 && e.push(e.pop().concat(e.shift()));
    },
    result: function() {
      var n = e;
      return e = [], t = null, n;
    }
  };
}
function je(e, t) {
  return W(e[0] - t[0]) < C && W(e[1] - t[1]) < C;
}
function ke(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function Ji(e, t, n, i, a) {
  var r = [], s = [], o, f;
  if (e.forEach(function(d) {
    if (!((b = d.length - 1) <= 0)) {
      var b, m = d[0], y = d[b], w;
      if (je(m, y)) {
        if (!m[2] && !y[2]) {
          for (a.lineStart(), o = 0; o < b; ++o) a.point((m = d[o])[0], m[1]);
          a.lineEnd();
          return;
        }
        y[0] += 2 * C;
      }
      r.push(w = new ke(m, d, null, !0)), s.push(w.o = new ke(m, null, w, !1)), r.push(w = new ke(y, d, null, !1)), s.push(w.o = new ke(y, null, w, !0));
    }
  }), !!r.length) {
    for (s.sort(t), oi(r), oi(s), o = 0, f = s.length; o < f; ++o)
      s[o].e = n = !n;
    for (var c = r[0], l, h; ; ) {
      for (var u = c, p = !0; u.v; ) if ((u = u.n) === c) return;
      l = u.z, a.lineStart();
      do {
        if (u.v = u.o.v = !0, u.e) {
          if (p)
            for (o = 0, f = l.length; o < f; ++o) a.point((h = l[o])[0], h[1]);
          else
            i(u.x, u.n.x, 1, a);
          u = u.n;
        } else {
          if (p)
            for (l = u.p.z, o = l.length - 1; o >= 0; --o) a.point((h = l[o])[0], h[1]);
          else
            i(u.x, u.p.x, -1, a);
          u = u.p;
        }
        u = u.o, l = u.z, p = !p;
      } while (!u.v);
      a.lineEnd();
    }
  }
}
function oi(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], a; ++n < t; )
      i.n = a = e[n], a.p = i, i = a;
    i.n = a = e[0], a.p = i;
  }
}
function en(e) {
  return W(e[0]) <= U ? e[0] : Ut(e[0]) * ((W(e[0]) + U) % pt - U);
}
function zr(e, t) {
  var n = en(t), i = t[1], a = D(i), r = [D(n), -O(n), 0], s = 0, o = 0, f = new Ht();
  a === 1 ? i = tt + C : a === -1 && (i = -tt - C);
  for (var c = 0, l = e.length; c < l; ++c)
    if (u = (h = e[c]).length)
      for (var h, u, p = h[u - 1], d = en(p), b = p[1] / 2 + $n, m = D(b), y = O(b), w = 0; w < u; ++w, d = E, m = G, y = M, p = g) {
        var g = h[w], E = en(g), S = g[1] / 2 + $n, G = D(S), M = O(S), v = E - d, N = v >= 0 ? 1 : -1, F = N * v, k = F > U, H = m * G;
        if (f.add(Dt(H * N * D(F), y * M + H * O(F))), s += k ? v + N * pt : v, k ^ d >= n ^ E >= n) {
          var I = Ce(Xt(p), Xt(g));
          fn(I);
          var P = Ce(r, I);
          fn(P);
          var x = (k ^ v >= 0 ? -1 : 1) * vt(P[2]);
          (i > x || i === x && (I[0] || I[1])) && (o += k ^ v >= 0 ? 1 : -1);
        }
      }
  return (s < -C || s < C && f < -1e-12) ^ o & 1;
}
function Zi(e, t, n, i) {
  return function(a) {
    var r = t(a), s = Di(), o = t(s), f = !1, c, l, h, u = {
      point: p,
      lineStart: b,
      lineEnd: m,
      polygonStart: function() {
        u.point = y, u.lineStart = w, u.lineEnd = g, l = [], c = [];
      },
      polygonEnd: function() {
        u.point = p, u.lineStart = b, u.lineEnd = m, l = _i(l);
        var E = zr(c, i);
        l.length ? (f || (a.polygonStart(), f = !0), Ji(l, qr, E, n, a)) : E && (f || (a.polygonStart(), f = !0), a.lineStart(), n(null, null, 1, a), a.lineEnd()), f && (a.polygonEnd(), f = !1), l = c = null;
      },
      sphere: function() {
        a.polygonStart(), a.lineStart(), n(null, null, 1, a), a.lineEnd(), a.polygonEnd();
      }
    };
    function p(E, S) {
      e(E, S) && a.point(E, S);
    }
    function d(E, S) {
      r.point(E, S);
    }
    function b() {
      u.point = d, r.lineStart();
    }
    function m() {
      u.point = p, r.lineEnd();
    }
    function y(E, S) {
      h.push([E, S]), o.point(E, S);
    }
    function w() {
      o.lineStart(), h = [];
    }
    function g() {
      y(h[0][0], h[0][1]), o.lineEnd();
      var E = o.clean(), S = s.result(), G, M = S.length, v, N, F;
      if (h.pop(), c.push(h), h = null, !!M) {
        if (E & 1) {
          if (N = S[0], (v = N.length - 1) > 0) {
            for (f || (a.polygonStart(), f = !0), a.lineStart(), G = 0; G < v; ++G) a.point((F = N[G])[0], F[1]);
            a.lineEnd();
          }
          return;
        }
        M > 1 && E & 2 && S.push(S.pop().concat(S.shift())), l.push(S.filter(Lr));
      }
    }
    return u;
  };
}
function Lr(e) {
  return e.length > 1;
}
function qr(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - tt - C : tt - e[1]) - ((t = t.x)[0] < 0 ? t[1] - tt - C : tt - t[1]);
}
const ci = Zi(
  function() {
    return !0;
  },
  Qr,
  Br,
  [-U, -tt]
);
function Qr(e) {
  var t = NaN, n = NaN, i = NaN, a;
  return {
    lineStart: function() {
      e.lineStart(), a = 1;
    },
    point: function(r, s) {
      var o = r > 0 ? U : -U, f = W(r - t);
      W(f - U) < C ? (e.point(t, n = (n + s) / 2 > 0 ? tt : -tt), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(o, n), e.point(r, n), a = 0) : i !== o && f >= U && (W(t - i) < C && (t -= i * C), W(r - o) < C && (r -= o * C), n = Xr(t, n, r, s), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(o, n), a = 0), e.point(t = r, n = s), i = o;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - a;
    }
  };
}
function Xr(e, t, n, i) {
  var a, r, s = D(e - n);
  return W(s) > C ? ge((D(t) * (r = O(i)) * D(n) - D(i) * (a = O(t)) * D(e)) / (a * r * s)) : (t + i) / 2;
}
function Br(e, t, n, i) {
  var a;
  if (e == null)
    a = n * tt, i.point(-U, a), i.point(0, a), i.point(U, a), i.point(U, 0), i.point(U, -a), i.point(0, -a), i.point(-U, -a), i.point(-U, 0), i.point(-U, a);
  else if (W(e[0] - t[0]) > C) {
    var r = e[0] < t[0] ? U : -U;
    a = n * r / 2, i.point(-r, a), i.point(0, a), i.point(r, a);
  } else
    i.point(t[0], t[1]);
}
function $r(e) {
  var t = O(e), n = 2 * B, i = t > 0, a = W(t) > C;
  function r(l, h, u, p) {
    Kr(p, e, n, u, l, h);
  }
  function s(l, h) {
    return O(l) * O(h) > t;
  }
  function o(l) {
    var h, u, p, d, b;
    return {
      lineStart: function() {
        d = p = !1, b = 1;
      },
      point: function(m, y) {
        var w = [m, y], g, E = s(m, y), S = i ? E ? 0 : c(m, y) : E ? c(m + (m < 0 ? U : -U), y) : 0;
        if (!h && (d = p = E) && l.lineStart(), E !== p && (g = f(h, w), (!g || je(h, g) || je(w, g)) && (w[2] = 1)), E !== p)
          b = 0, E ? (l.lineStart(), g = f(w, h), l.point(g[0], g[1])) : (g = f(h, w), l.point(g[0], g[1], 2), l.lineEnd()), h = g;
        else if (a && h && i ^ E) {
          var G;
          !(S & u) && (G = f(w, h, !0)) && (b = 0, i ? (l.lineStart(), l.point(G[0][0], G[0][1]), l.point(G[1][0], G[1][1]), l.lineEnd()) : (l.point(G[1][0], G[1][1]), l.lineEnd(), l.lineStart(), l.point(G[0][0], G[0][1], 3)));
        }
        E && (!h || !je(h, w)) && l.point(w[0], w[1]), h = w, p = E, u = S;
      },
      lineEnd: function() {
        p && l.lineEnd(), h = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return b | (d && p) << 1;
      }
    };
  }
  function f(l, h, u) {
    var p = Xt(l), d = Xt(h), b = [1, 0, 0], m = Ce(p, d), y = Se(m, m), w = m[0], g = y - w * w;
    if (!g) return !u && l;
    var E = t * y / g, S = -t * w / g, G = Ce(b, m), M = Ge(b, E), v = Ge(m, S);
    tn(M, v);
    var N = G, F = Se(M, N), k = Se(N, N), H = F * F - k * (Se(M, M) - 1);
    if (!(H < 0)) {
      var I = yt(H), P = Ge(N, (-F - I) / k);
      if (tn(P, M), P = hn(P), !u) return P;
      var x = l[0], j = h[0], J = l[1], A = h[1], Z;
      j < x && (Z = x, x = j, j = Z);
      var V = j - x, K = W(V - U) < C, L = K || V < C;
      if (!K && A < J && (Z = J, J = A, A = Z), L ? K ? J + A > 0 ^ P[1] < (W(P[0] - x) < C ? J : A) : J <= P[1] && P[1] <= A : V > U ^ (x <= P[0] && P[0] <= j)) {
        var Y = Ge(N, (-F + I) / k);
        return tn(Y, M), [P, hn(Y)];
      }
    }
  }
  function c(l, h) {
    var u = i ? e : U - e, p = 0;
    return l < -u ? p |= 1 : l > u && (p |= 2), h < -u ? p |= 4 : h > u && (p |= 8), p;
  }
  return Zi(s, o, r, i ? [0, -e] : [-U, e - U]);
}
function ts(e, t, n, i, a, r) {
  var s = e[0], o = e[1], f = t[0], c = t[1], l = 0, h = 1, u = f - s, p = c - o, d;
  if (d = n - s, !(!u && d > 0)) {
    if (d /= u, u < 0) {
      if (d < l) return;
      d < h && (h = d);
    } else if (u > 0) {
      if (d > h) return;
      d > l && (l = d);
    }
    if (d = a - s, !(!u && d < 0)) {
      if (d /= u, u < 0) {
        if (d > h) return;
        d > l && (l = d);
      } else if (u > 0) {
        if (d < l) return;
        d < h && (h = d);
      }
      if (d = i - o, !(!p && d > 0)) {
        if (d /= p, p < 0) {
          if (d < l) return;
          d < h && (h = d);
        } else if (p > 0) {
          if (d > h) return;
          d > l && (l = d);
        }
        if (d = r - o, !(!p && d < 0)) {
          if (d /= p, p < 0) {
            if (d > h) return;
            d > l && (l = d);
          } else if (p > 0) {
            if (d < l) return;
            d < h && (h = d);
          }
          return l > 0 && (e[0] = s + l * u, e[1] = o + l * p), h < 1 && (t[0] = s + h * u, t[1] = o + h * p), !0;
        }
      }
    }
  }
}
var ae = 1e9, Me = -ae;
function es(e, t, n, i) {
  function a(c, l) {
    return e <= c && c <= n && t <= l && l <= i;
  }
  function r(c, l, h, u) {
    var p = 0, d = 0;
    if (c == null || (p = s(c, h)) !== (d = s(l, h)) || f(c, l) < 0 ^ h > 0)
      do
        u.point(p === 0 || p === 3 ? e : n, p > 1 ? i : t);
      while ((p = (p + h + 4) % 4) !== d);
    else
      u.point(l[0], l[1]);
  }
  function s(c, l) {
    return W(c[0] - e) < C ? l > 0 ? 0 : 3 : W(c[0] - n) < C ? l > 0 ? 2 : 1 : W(c[1] - t) < C ? l > 0 ? 1 : 0 : l > 0 ? 3 : 2;
  }
  function o(c, l) {
    return f(c.x, l.x);
  }
  function f(c, l) {
    var h = s(c, 1), u = s(l, 1);
    return h !== u ? h - u : h === 0 ? l[1] - c[1] : h === 1 ? c[0] - l[0] : h === 2 ? c[1] - l[1] : l[0] - c[0];
  }
  return function(c) {
    var l = c, h = Di(), u, p, d, b, m, y, w, g, E, S, G, M = {
      point: v,
      lineStart: H,
      lineEnd: I,
      polygonStart: F,
      polygonEnd: k
    };
    function v(x, j) {
      a(x, j) && l.point(x, j);
    }
    function N() {
      for (var x = 0, j = 0, J = p.length; j < J; ++j)
        for (var A = p[j], Z = 1, V = A.length, K = A[0], L, Y, X = K[0], Q = K[1]; Z < V; ++Z)
          L = X, Y = Q, K = A[Z], X = K[0], Q = K[1], Y <= i ? Q > i && (X - L) * (i - Y) > (Q - Y) * (e - L) && ++x : Q <= i && (X - L) * (i - Y) < (Q - Y) * (e - L) && --x;
      return x;
    }
    function F() {
      l = h, u = [], p = [], G = !0;
    }
    function k() {
      var x = N(), j = G && x, J = (u = _i(u)).length;
      (j || J) && (c.polygonStart(), j && (c.lineStart(), r(null, null, 1, c), c.lineEnd()), J && Ji(u, o, x, r, c), c.polygonEnd()), l = c, u = p = d = null;
    }
    function H() {
      M.point = P, p && p.push(d = []), S = !0, E = !1, w = g = NaN;
    }
    function I() {
      u && (P(b, m), y && E && h.rejoin(), u.push(h.result())), M.point = v, E && l.lineEnd();
    }
    function P(x, j) {
      var J = a(x, j);
      if (p && d.push([x, j]), S)
        b = x, m = j, y = J, S = !1, J && (l.lineStart(), l.point(x, j));
      else if (J && E) l.point(x, j);
      else {
        var A = [w = Math.max(Me, Math.min(ae, w)), g = Math.max(Me, Math.min(ae, g))], Z = [x = Math.max(Me, Math.min(ae, x)), j = Math.max(Me, Math.min(ae, j))];
        ts(A, Z, e, t, n, i) ? (E || (l.lineStart(), l.point(A[0], A[1])), l.point(Z[0], Z[1]), J || l.lineEnd(), G = !1) : J && (l.lineStart(), l.point(x, j), G = !1);
      }
      w = x, g = j, E = J;
    }
    return M;
  };
}
function li(e, t, n) {
  var i = zt(e, t - C, n).concat(t);
  return function(a) {
    return i.map(function(r) {
      return [a, r];
    });
  };
}
function hi(e, t, n) {
  var i = zt(e, t - C, n).concat(t);
  return function(a) {
    return i.map(function(r) {
      return [r, a];
    });
  };
}
function fi() {
  var e, t, n, i, a, r, s, o, f = 10, c = f, l = 90, h = 360, u, p, d, b, m = 2.5;
  function y() {
    return { type: "MultiLineString", coordinates: w() };
  }
  function w() {
    return zt(we(i / l) * l, n, l).map(d).concat(zt(we(o / h) * h, s, h).map(b)).concat(zt(we(t / f) * f, e, f).filter(function(g) {
      return W(g % l) > C;
    }).map(u)).concat(zt(we(r / c) * c, a, c).filter(function(g) {
      return W(g % h) > C;
    }).map(p));
  }
  return y.lines = function() {
    return w().map(function(g) {
      return { type: "LineString", coordinates: g };
    });
  }, y.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        d(i).concat(
          b(s).slice(1),
          d(n).reverse().slice(1),
          b(o).reverse().slice(1)
        )
      ]
    };
  }, y.extent = function(g) {
    return arguments.length ? y.extentMajor(g).extentMinor(g) : y.extentMinor();
  }, y.extentMajor = function(g) {
    return arguments.length ? (i = +g[0][0], n = +g[1][0], o = +g[0][1], s = +g[1][1], i > n && (g = i, i = n, n = g), o > s && (g = o, o = s, s = g), y.precision(m)) : [[i, o], [n, s]];
  }, y.extentMinor = function(g) {
    return arguments.length ? (t = +g[0][0], e = +g[1][0], r = +g[0][1], a = +g[1][1], t > e && (g = t, t = e, e = g), r > a && (g = r, r = a, a = g), y.precision(m)) : [[t, r], [e, a]];
  }, y.step = function(g) {
    return arguments.length ? y.stepMajor(g).stepMinor(g) : y.stepMinor();
  }, y.stepMajor = function(g) {
    return arguments.length ? (l = +g[0], h = +g[1], y) : [l, h];
  }, y.stepMinor = function(g) {
    return arguments.length ? (f = +g[0], c = +g[1], y) : [f, c];
  }, y.precision = function(g) {
    return arguments.length ? (m = +g, u = li(r, a, 90), p = hi(t, e, m), d = li(o, s, 90), b = hi(i, n, m), y) : m;
  }, y.extentMajor([[-180, -90 + C], [180, 90 - C]]).extentMinor([[-180, -80 - C], [180, 80 + C]]);
}
const pn = (e) => e;
var nn = new Ht(), gn = new Ht(), Oi, Yi, mn, bn, _t = {
  point: bt,
  lineStart: bt,
  lineEnd: bt,
  polygonStart: function() {
    _t.lineStart = ns, _t.lineEnd = as;
  },
  polygonEnd: function() {
    _t.lineStart = _t.lineEnd = _t.point = bt, nn.add(W(gn)), gn = new Ht();
  },
  result: function() {
    var e = nn / 2;
    return nn = new Ht(), e;
  }
};
function ns() {
  _t.point = is;
}
function is(e, t) {
  _t.point = Hi, Oi = mn = e, Yi = bn = t;
}
function Hi(e, t) {
  gn.add(bn * e - mn * t), mn = e, bn = t;
}
function as() {
  Hi(Oi, Yi);
}
var Bt = 1 / 0, Ue = Bt, fe = -Bt, De = fe, Je = {
  point: rs,
  lineStart: bt,
  lineEnd: bt,
  polygonStart: bt,
  polygonEnd: bt,
  result: function() {
    var e = [[Bt, Ue], [fe, De]];
    return fe = De = -(Ue = Bt = 1 / 0), e;
  }
};
function rs(e, t) {
  e < Bt && (Bt = e), e > fe && (fe = e), t < Ue && (Ue = t), t > De && (De = t);
}
var yn = 0, En = 0, re = 0, Ze = 0, Oe = 0, Lt = 0, xn = 0, wn = 0, se = 0, Ai, Vi, kt, Mt, mt = {
  point: At,
  lineStart: ui,
  lineEnd: di,
  polygonStart: function() {
    mt.lineStart = cs, mt.lineEnd = ls;
  },
  polygonEnd: function() {
    mt.point = At, mt.lineStart = ui, mt.lineEnd = di;
  },
  result: function() {
    var e = se ? [xn / se, wn / se] : Lt ? [Ze / Lt, Oe / Lt] : re ? [yn / re, En / re] : [NaN, NaN];
    return yn = En = re = Ze = Oe = Lt = xn = wn = se = 0, e;
  }
};
function At(e, t) {
  yn += e, En += t, ++re;
}
function ui() {
  mt.point = ss;
}
function ss(e, t) {
  mt.point = os, At(kt = e, Mt = t);
}
function os(e, t) {
  var n = e - kt, i = t - Mt, a = yt(n * n + i * i);
  Ze += a * (kt + e) / 2, Oe += a * (Mt + t) / 2, Lt += a, At(kt = e, Mt = t);
}
function di() {
  mt.point = At;
}
function cs() {
  mt.point = hs;
}
function ls() {
  Wi(Ai, Vi);
}
function hs(e, t) {
  mt.point = Wi, At(Ai = kt = e, Vi = Mt = t);
}
function Wi(e, t) {
  var n = e - kt, i = t - Mt, a = yt(n * n + i * i);
  Ze += a * (kt + e) / 2, Oe += a * (Mt + t) / 2, Lt += a, a = Mt * e - kt * t, xn += a * (kt + e), wn += a * (Mt + t), se += a * 3, At(kt = e, Mt = t);
}
function Ki(e) {
  this._context = e;
}
Ki.prototype = {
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
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, pt);
        break;
      }
    }
  },
  result: bt
};
var Sn = new Ht(), an, zi, Li, oe, ce, ue = {
  point: bt,
  lineStart: function() {
    ue.point = fs;
  },
  lineEnd: function() {
    an && qi(zi, Li), ue.point = bt;
  },
  polygonStart: function() {
    an = !0;
  },
  polygonEnd: function() {
    an = null;
  },
  result: function() {
    var e = +Sn;
    return Sn = new Ht(), e;
  }
};
function fs(e, t) {
  ue.point = qi, zi = oe = e, Li = ce = t;
}
function qi(e, t) {
  oe -= e, ce -= t, Sn.add(yt(oe * oe + ce * ce)), oe = e, ce = t;
}
let pi, Ye, gi, mi;
class bi {
  constructor(t) {
    this._append = t == null ? Qi : us(t), this._radius = 4.5, this._ = "";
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
        if (this._append`M${t},${n}`, this._radius !== gi || this._append !== Ye) {
          const i = this._radius, a = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, gi = i, Ye = this._append, mi = this._, this._ = a;
        }
        this._ += mi;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Qi(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function us(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Qi;
  if (t !== pi) {
    const n = 10 ** t;
    pi = t, Ye = function(a) {
      let r = 1;
      this._ += a[0];
      for (const s = a.length; r < s; ++r)
        this._ += Math.round(arguments[r] * n) / n + a[r];
    };
  }
  return Ye;
}
function Fe(e, t) {
  let n = 3, i = 4.5, a, r;
  function s(o) {
    return o && (typeof i == "function" && r.pointRadius(+i.apply(this, arguments)), Wt(o, a(r))), r.result();
  }
  return s.area = function(o) {
    return Wt(o, a(_t)), _t.result();
  }, s.measure = function(o) {
    return Wt(o, a(ue)), ue.result();
  }, s.bounds = function(o) {
    return Wt(o, a(Je)), Je.result();
  }, s.centroid = function(o) {
    return Wt(o, a(mt)), mt.result();
  }, s.projection = function(o) {
    return arguments.length ? (a = o == null ? (e = null, pn) : (e = o).stream, s) : e;
  }, s.context = function(o) {
    return arguments.length ? (r = o == null ? (t = null, new bi(n)) : new Ki(t = o), typeof i != "function" && r.pointRadius(i), s) : t;
  }, s.pointRadius = function(o) {
    return arguments.length ? (i = typeof o == "function" ? o : (r.pointRadius(+o), +o), s) : i;
  }, s.digits = function(o) {
    if (!arguments.length) return n;
    if (o == null) n = null;
    else {
      const f = Math.floor(o);
      if (!(f >= 0)) throw new RangeError(`invalid digits: ${o}`);
      n = f;
    }
    return t === null && (r = new bi(n)), s;
  }, s.projection(e).digits(n).context(t);
}
function Pn(e) {
  return function(t) {
    var n = new Gn();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function Gn() {
}
Gn.prototype = {
  constructor: Gn,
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
function Rn(e, t, n) {
  var i = e.clipExtent && e.clipExtent();
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), Wt(n, e.stream(Je)), t(Je.result()), i != null && e.clipExtent(i), e;
}
function Xi(e, t, n) {
  return Rn(e, function(i) {
    var a = t[1][0] - t[0][0], r = t[1][1] - t[0][1], s = Math.min(a / (i[1][0] - i[0][0]), r / (i[1][1] - i[0][1])), o = +t[0][0] + (a - s * (i[1][0] + i[0][0])) / 2, f = +t[0][1] + (r - s * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * s).translate([o, f]);
  }, n);
}
function ds(e, t, n) {
  return Xi(e, [[0, 0], t], n);
}
function ps(e, t, n) {
  return Rn(e, function(i) {
    var a = +t, r = a / (i[1][0] - i[0][0]), s = (a - r * (i[1][0] + i[0][0])) / 2, o = -r * i[0][1];
    e.scale(150 * r).translate([s, o]);
  }, n);
}
function gs(e, t, n) {
  return Rn(e, function(i) {
    var a = +t, r = a / (i[1][1] - i[0][1]), s = -r * i[0][0], o = (a - r * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * r).translate([s, o]);
  }, n);
}
var yi = 16, ms = O(30 * B);
function Ei(e, t) {
  return +t ? ys(e, t) : bs(e);
}
function bs(e) {
  return Pn({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function ys(e, t) {
  function n(i, a, r, s, o, f, c, l, h, u, p, d, b, m) {
    var y = c - i, w = l - a, g = y * y + w * w;
    if (g > 4 * t && b--) {
      var E = s + u, S = o + p, G = f + d, M = yt(E * E + S * S + G * G), v = vt(G /= M), N = W(W(G) - 1) < C || W(r - h) < C ? (r + h) / 2 : Dt(S, E), F = e(N, v), k = F[0], H = F[1], I = k - i, P = H - a, x = w * I - y * P;
      (x * x / g > t || W((y * I + w * P) / g - 0.5) > 0.3 || s * u + o * p + f * d < ms) && (n(i, a, r, s, o, f, k, H, N, E /= M, S /= M, G, b, m), m.point(k, H), n(k, H, N, E, S, G, c, l, h, u, p, d, b, m));
    }
  }
  return function(i) {
    var a, r, s, o, f, c, l, h, u, p, d, b, m = {
      point: y,
      lineStart: w,
      lineEnd: E,
      polygonStart: function() {
        i.polygonStart(), m.lineStart = S;
      },
      polygonEnd: function() {
        i.polygonEnd(), m.lineStart = w;
      }
    };
    function y(v, N) {
      v = e(v, N), i.point(v[0], v[1]);
    }
    function w() {
      h = NaN, m.point = g, i.lineStart();
    }
    function g(v, N) {
      var F = Xt([v, N]), k = e(v, N);
      n(h, u, l, p, d, b, h = k[0], u = k[1], l = v, p = F[0], d = F[1], b = F[2], yi, i), i.point(h, u);
    }
    function E() {
      m.point = y, i.lineEnd();
    }
    function S() {
      w(), m.point = G, m.lineEnd = M;
    }
    function G(v, N) {
      g(a = v, N), r = h, s = u, o = p, f = d, c = b, m.point = g;
    }
    function M() {
      n(h, u, l, p, d, b, r, s, a, o, f, c, yi, i), m.lineEnd = E, E();
    }
    return m;
  };
}
var Es = Pn({
  point: function(e, t) {
    this.stream.point(e * B, t * B);
  }
});
function xs(e) {
  return Pn({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function ws(e, t, n, i, a) {
  function r(s, o) {
    return s *= i, o *= a, [t + e * s, n - e * o];
  }
  return r.invert = function(s, o) {
    return [(s - t) / e * i, (n - o) / e * a];
  }, r;
}
function xi(e, t, n, i, a, r) {
  if (!r) return ws(e, t, n, i, a);
  var s = O(r), o = D(r), f = s * e, c = o * e, l = s / e, h = o / e, u = (o * n - s * t) / e, p = (o * t + s * n) / e;
  function d(b, m) {
    return b *= i, m *= a, [f * b - c * m + t, n - c * b - f * m];
  }
  return d.invert = function(b, m) {
    return [i * (l * b - h * m + u), a * (p - h * b - l * m)];
  }, d;
}
function Vt(e) {
  return Bi(function() {
    return e;
  })();
}
function Bi(e) {
  var t, n = 150, i = 480, a = 250, r = 0, s = 0, o = 0, f = 0, c = 0, l, h = 0, u = 1, p = 1, d = null, b = ci, m = null, y, w, g, E = pn, S = 0.5, G, M, v, N, F;
  function k(x) {
    return v(x[0] * B, x[1] * B);
  }
  function H(x) {
    return x = v.invert(x[0], x[1]), x && [x[0] * ot, x[1] * ot];
  }
  k.stream = function(x) {
    return N && F === x ? N : N = Es(xs(l)(b(G(E(F = x)))));
  }, k.preclip = function(x) {
    return arguments.length ? (b = x, d = void 0, P()) : b;
  }, k.postclip = function(x) {
    return arguments.length ? (E = x, m = y = w = g = null, P()) : E;
  }, k.clipAngle = function(x) {
    return arguments.length ? (b = +x ? $r(d = x * B) : (d = null, ci), P()) : d * ot;
  }, k.clipExtent = function(x) {
    return arguments.length ? (E = x == null ? (m = y = w = g = null, pn) : es(m = +x[0][0], y = +x[0][1], w = +x[1][0], g = +x[1][1]), P()) : m == null ? null : [[m, y], [w, g]];
  }, k.scale = function(x) {
    return arguments.length ? (n = +x, I()) : n;
  }, k.translate = function(x) {
    return arguments.length ? (i = +x[0], a = +x[1], I()) : [i, a];
  }, k.center = function(x) {
    return arguments.length ? (r = x[0] % 360 * B, s = x[1] % 360 * B, I()) : [r * ot, s * ot];
  }, k.rotate = function(x) {
    return arguments.length ? (o = x[0] % 360 * B, f = x[1] % 360 * B, c = x.length > 2 ? x[2] % 360 * B : 0, I()) : [o * ot, f * ot, c * ot];
  }, k.angle = function(x) {
    return arguments.length ? (h = x % 360 * B, I()) : h * ot;
  }, k.reflectX = function(x) {
    return arguments.length ? (u = x ? -1 : 1, I()) : u < 0;
  }, k.reflectY = function(x) {
    return arguments.length ? (p = x ? -1 : 1, I()) : p < 0;
  }, k.precision = function(x) {
    return arguments.length ? (G = Ei(M, S = x * x), P()) : yt(S);
  }, k.fitExtent = function(x, j) {
    return Xi(k, x, j);
  }, k.fitSize = function(x, j) {
    return ds(k, x, j);
  }, k.fitWidth = function(x, j) {
    return ps(k, x, j);
  }, k.fitHeight = function(x, j) {
    return gs(k, x, j);
  };
  function I() {
    var x = xi(n, 0, 0, u, p, h).apply(null, t(r, s)), j = xi(n, i - x[0], a - x[1], u, p, h);
    return l = Ui(o, f, c), M = un(t, j), v = un(l, M), G = Ei(M, S), P();
  }
  function P() {
    return N = F = null, k;
  }
  return function() {
    return t = e.apply(this, arguments), k.invert = t.invert && H, I();
  };
}
function $i(e) {
  var t = 0, n = U / 3, i = Bi(e), a = i(t, n);
  return a.parallels = function(r) {
    return arguments.length ? i(t = r[0] * B, n = r[1] * B) : [t * ot, n * ot];
  }, a;
}
function Ss(e) {
  var t = O(e);
  function n(i, a) {
    return [i * t, D(a) / t];
  }
  return n.invert = function(i, a) {
    return [i / t, vt(a * t)];
  }, n;
}
function Gs(e, t) {
  var n = D(e), i = (n + D(t)) / 2;
  if (W(i) < C) return Ss(e);
  var a = 1 + n * (2 * i - n), r = yt(a) / i;
  function s(o, f) {
    var c = yt(a - 2 * i * D(f)) / i;
    return [c * D(o *= i), r - c * O(o)];
  }
  return s.invert = function(o, f) {
    var c = r - f, l = Dt(o, W(c)) * Ut(c);
    return c * i < 0 && (l -= U * Ut(o) * Ut(c)), [l / i, vt((a - (o * o + c * c) * i * i) / (2 * i))];
  }, s;
}
function wi() {
  return $i(Gs).scale(155.424).center([0, 33.6442]);
}
function ks(e) {
  return function(t, n) {
    var i = O(t), a = O(n), r = e(i * a);
    return r === 1 / 0 ? [2, 0] : [
      r * a * D(t),
      r * D(n)
    ];
  };
}
function Ve(e) {
  return function(t, n) {
    var i = yt(t * t + n * n), a = e(i), r = D(a), s = O(a);
    return [
      Dt(t * r, i * s),
      vt(i && n * r / i)
    ];
  };
}
var ta = ks(function(e) {
  return yt(2 / (1 + e));
});
ta.invert = Ve(function(e) {
  return 2 * vt(e / 2);
});
function Si() {
  return Vt(ta).scale(124.75).clipAngle(180 - 1e-3);
}
function We(e, t) {
  return [e, cn(Ci((tt + t) / 2))];
}
We.invert = function(e, t) {
  return [e, 2 * ge(Ar(t)) - tt];
};
function Ms() {
  return Fs(We).scale(961 / pt);
}
function Fs(e) {
  var t = Vt(e), n = t.center, i = t.scale, a = t.translate, r = t.clipExtent, s = null, o, f, c;
  t.scale = function(h) {
    return arguments.length ? (i(h), l()) : i();
  }, t.translate = function(h) {
    return arguments.length ? (a(h), l()) : a();
  }, t.center = function(h) {
    return arguments.length ? (n(h), l()) : n();
  }, t.clipExtent = function(h) {
    return arguments.length ? (h == null ? s = o = f = c = null : (s = +h[0][0], o = +h[0][1], f = +h[1][0], c = +h[1][1]), l()) : s == null ? null : [[s, o], [f, c]];
  };
  function l() {
    var h = U * i(), u = t(Wr(t.rotate()).invert([0, 0]));
    return r(s == null ? [[u[0] - h, u[1] - h], [u[0] + h, u[1] + h]] : e === We ? [[Math.max(u[0] - h, s), o], [Math.min(u[0] + h, f), c]] : [[s, Math.max(u[1] - h, o)], [f, Math.min(u[1] + h, c)]]);
  }
  return l();
}
function ve(e) {
  return Ci((tt + e) / 2);
}
function vs(e, t) {
  var n = O(e), i = e === t ? D(e) : cn(n / O(t)) / cn(ve(t) / ve(e)), a = n * $e(ve(e), i) / i;
  if (!i) return We;
  function r(s, o) {
    a > 0 ? o < -tt + C && (o = -tt + C) : o > tt - C && (o = tt - C);
    var f = a / $e(ve(o), i);
    return [f * D(i * s), a - f * O(i * s)];
  }
  return r.invert = function(s, o) {
    var f = a - o, c = Ut(i) * yt(s * s + f * f), l = Dt(s, W(f)) * Ut(f);
    return f * i < 0 && (l -= U * Ut(s) * Ut(f)), [l / i, 2 * ge($e(a / c, 1 / i)) - tt];
  }, r;
}
function js() {
  return $i(vs).scale(109.5).parallels([30, 30]);
}
function kn(e, t) {
  return [e, t];
}
kn.invert = kn;
function Mn() {
  return Vt(kn).scale(152.63);
}
function ea(e, t) {
  var n = O(t), i = O(e) * n;
  return [n * D(e) / i, D(t) / i];
}
ea.invert = Ve(ge);
function Ns() {
  return Vt(ea).scale(144.049).clipAngle(60);
}
function na(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
na.invert = function(e, t) {
  var n = t, i = 25, a;
  do {
    var r = n * n, s = r * r;
    n -= a = (n * (1.007226 + r * (0.015085 + s * (-0.044475 + 0.028874 * r - 5916e-6 * s))) - t) / (1.007226 + r * (0.015085 * 3 + s * (-0.044475 * 7 + 0.028874 * 9 * r - 5916e-6 * 11 * s)));
  } while (W(a) > C && --i > 0);
  return [
    e / (0.8707 + (r = n * n) * (-0.131979 + r * (-0.013791 + r * r * r * (3971e-6 - 1529e-6 * r)))),
    n
  ];
};
function Gi() {
  return Vt(na).scale(175.295);
}
function ia(e, t) {
  return [O(t) * D(e), D(t)];
}
ia.invert = Ve(vt);
function Ps() {
  return Vt(ia).scale(249.5).clipAngle(90 + C);
}
function aa(e, t) {
  var n = O(t), i = 1 + O(e) * n;
  return [n * D(e) / i, D(t) / i];
}
aa.invert = Ve(function(e) {
  return 2 * ge(e);
});
function Rs() {
  return Vt(aa).scale(250).clipAngle(142);
}
const _s = {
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
class Ts {
  constructor(t, n, i, a, r = {}) {
    this._lons = t, this._lats = n, this._opts = { ..._s, ...r };
    const s = t.length, o = n.length;
    this._nlon = s, this._nlat = o, this._u = ki(i, o, s), this._v = ki(a, o, s);
    let f = 1 / 0, c = -1 / 0;
    for (let l = 0; l < this._u.length; l++) {
      const h = Math.hypot(this._u[l], this._v[l]);
      isFinite(h) && (h < f && (f = h), h > c && (c = h));
    }
    this._minM = r.vmin ?? f, this._maxM = r.vmax ?? c;
  }
  /**
   * Render arrows as SVG path elements into an existing <g> group.
   * @param {SVGGElement} group        SVG group element to render into
   * @param {Function}    projectFn    [lon, lat] → [x, y] in pixels
   * @param {number}      canvasWidth  used for density auto-tuning
   */
  render(t, n, i) {
    const a = this._opts, r = this._nlon, s = this._nlat, o = "http://www.w3.org/2000/svg", f = a.density ?? Math.max(1, Math.round(r / 30)), c = a.cmap ? Ct(a.cmap) : null, l = this._maxM - this._minM || 1;
    for (; t.firstChild; ) t.removeChild(t.firstChild);
    for (let h = 0; h < s; h += f)
      for (let u = 0; u < r; u += f) {
        const p = h * r + u, d = this._u[p], b = this._v[p];
        if (!isFinite(d) || !isFinite(b)) continue;
        const m = Math.hypot(d, b);
        if (m === 0) continue;
        const y = n([this._lons[u], this._lats[h]]);
        if (!y) continue;
        const w = 0.5, g = n([this._lons[u] + w, this._lats[h]]), E = n([this._lons[u], this._lats[h] + w]);
        if (!g || !E) continue;
        const S = (g[0] - y[0]) / w, G = (g[1] - y[1]) / w, M = (E[0] - y[0]) / w, v = (E[1] - y[1]) / w, N = Math.min(m, this._maxM) / this._maxM * a.scale, F = d / m, k = b / m, H = (S * F + M * k) * N / Math.hypot(S, G), I = (G * F + v * k) * N / Math.hypot(S, G), P = c ? `rgb(${c(Math.max(0, Math.min(1, (m - this._minM) / l))).join(",")})` : a.color, x = y[0] - H / 2, j = y[1] - I / 2, J = y[0] + H / 2, A = y[1] + I / 2, Z = document.createElementNS(o, "line");
        Z.setAttribute("x1", x), Z.setAttribute("y1", j), Z.setAttribute("x2", J), Z.setAttribute("y2", A), Z.setAttribute("stroke", P), Z.setAttribute("stroke-width", a.linewidth), Z.setAttribute("stroke-linecap", "round"), t.appendChild(Z);
        const V = Math.atan2(I, H), K = a.headSize, L = J - K * Math.cos(V - Math.PI / 7), Y = A - K * Math.sin(V - Math.PI / 7), X = J - K * Math.cos(V + Math.PI / 7), Q = A - K * Math.sin(V + Math.PI / 7), $ = document.createElementNS(o, "polygon");
        $.setAttribute("points", `${J},${A} ${L},${Y} ${X},${Q}`), $.setAttribute("fill", P), t.appendChild($);
      }
  }
}
function ki(e, t, n) {
  if (e instanceof Float32Array || e instanceof Float64Array || !Array.isArray(e[0])) return e;
  const a = new Float32Array(t * n);
  for (let r = 0; r < t; r++)
    for (let s = 0; s < n; s++)
      a[r * n + s] = e[r][s];
  return a;
}
const Is = {
  equirectangular: Mn,
  platecarree: Mn,
  mercator: Ms,
  orthographic: Ps,
  naturalearth: Gi,
  naturalearth1: Gi,
  stereographic: Rs,
  azimuthalequalarea: Si,
  equalarea: Si,
  coniquequalarea: wi,
  albers: wi,
  lambertconformal: js,
  gnomonic: Ns
};
function Cs(e) {
  const t = (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
  return Is[t] ?? Mn;
}
const Mi = 960;
class zs {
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
      rotate: f = null,
      tooltip: c = !0,
      interactive: l = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: h = null
    } = n;
    this._background = a, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._fieldData = null, this._gratEl = null, this._activeAnims = [], this._extent = h || null, this._projName = i, this._bgImageData = null;
    const u = this._el.getBoundingClientRect();
    this._w = u.width || 900, this._h = u.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = a, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const d = "http://www.w3.org/2000/svg";
    if (this._NS = d, this._svg = document.createElementNS(d, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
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
    })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", this._onClick.bind(this)), l && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = Cs(i)().fitSize([this._w, this._h], { type: "Sphere" }), f ? this._proj.rotate(f) : (o[0] !== 0 || o[1] !== 0) && this._proj.rotate([-o[0], -o[1], 0]), h) {
      const [b, m, y, w] = h, g = Math.min(this._w, this._h) * 0.04, E = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[b, y], [b, w], [m, w], [m, y], [b, y]]]
        }
      };
      this._proj.fitExtent([[g, g], [this._w - g, this._h - g]], E);
    }
    this._path = Fe().projection(this._proj), this._sphereSvg = document.createElementNS(d, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(d, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", a), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), r && (this._gratEl = document.createElementNS(d, "path"), this._gratEl.setAttribute("d", this._path(fi()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", s), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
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
    const r = ++this._nextId, { cmap: s = "viridis", alpha: o = 0.85, vmin: f = null, vmax: c = null } = a, l = Ne(t, n, i, f, c);
    return this._rasterize(l, t, n, Ct(s), o, null), this._storeField(t, n, l, a), this._layers.push({ id: r, type: "pcolormesh", lons: t, lats: n, field: i, opts: a }), r;
  }
  /**
   * Banded colour-filled field.  Equivalent to ax.contourf() in cartopy.
   * @param {number} opts.levels   Number of discrete bands (default 12)
   */
  contourf(t, n, i, a = {}) {
    const r = ++this._nextId, { cmap: s = "viridis", alpha: o = 0.85, levels: f = 12, vmin: c = null, vmax: l = null } = a, h = Ne(t, n, i, c, l);
    return this._rasterize(h, t, n, Ct(s), o, f), this._storeField(t, n, h, a), this._layers.push({ id: r, type: "contourf", lons: t, lats: n, field: i, opts: a }), r;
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
    const i = t === "coastlines" ? "rgba(200,220,255,0.85)" : "rgba(180,180,200,0.5)", { color: a = i, linewidth: r = 0.8, opacity: s = 1, url: o = null, fill: f = "none" } = n, c = this._featureGroups.find((d) => d.type === t);
    if (c)
      return c.opts = { color: a, linewidth: r, opacity: s }, c.svgGroup.setAttribute("opacity", String(s)), c.geojson && this._renderFeature(c), this;
    const l = o || Ii[t];
    if (!l)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const h = this._NS, u = document.createElementNS(h, "g");
    u.setAttribute("class", `tp-feature-${t}`), u.setAttribute("opacity", String(s)), this._svg.appendChild(u);
    const p = { type: t, opts: { color: a, linewidth: r, opacity: s, fill: f }, svgGroup: u, geojson: null };
    return this._featureGroups.push(p), fetch(l).then((d) => d.json()).then((d) => {
      p.geojson = d, this._renderFeature(p);
    }).catch((d) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, d)), this;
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
    const s = ++this._nextId, o = this._NS, f = document.createElementNS(o, "g");
    f.setAttribute("class", `tp-quiver-${s}`), this._svg.appendChild(f);
    const c = new Ts(t, n, i, a, r);
    return c.render(f, (l) => this._proj(l), this._w), this._layers.push({ id: s, type: "quiver", lons: t, lats: n, u: i, v: a, opts: r, svgGroup: f, qLayer: c }), s;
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
    } = i, f = this._NS, c = document.createElementNS(f, "g");
    c.setAttribute("class", "tp-marker");
    const l = document.createElementNS(f, "circle"), h = document.createElementNS(f, "circle");
    c.appendChild(h), c.appendChild(l);
    let u = null;
    a && (u = document.createElementNS(f, "text"), u.setAttribute("font-size", "11"), u.setAttribute("font-family", "system-ui, sans-serif"), u.setAttribute("fill", "#e2e8f0"), u.setAttribute("paint-order", "stroke"), u.setAttribute("stroke", "rgba(0,0,0,0.85)"), u.setAttribute("stroke-width", "3"), u.textContent = a, c.appendChild(u));
    const p = { lat: t, lon: n, color: r, size: s, ringColor: o, label: a, svgEl: c, circleEl: l, ringEl: h, labelEl: u, id: ++this._nextId };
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
    let f = NaN;
    if (this._fieldData) {
      const c = this._fieldData;
      f = rn(s, o, c.lons, c.lats, c.get, c.nlon, c.nlat);
    }
    for (const c of this._clickHandlers) c({ lat: o, lon: s, value: f, x: i, y: a });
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
      const l = c.clientX - i, h = c.clientY - a;
      (Math.abs(l) > 3 || Math.abs(h) > 3) && (n = !0), this._proj.translate([r + l, s + h]), this._redrawAll();
    }, f = () => {
      t && (t = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", o), window.addEventListener("mouseup", f), this._canvas.addEventListener("click", (c) => {
      n && (c.stopImmediatePropagation(), n = !1);
    }, !0), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const l = c.deltaY < 0 ? 1.12 : 1 / 1.12, h = this._canvas.getBoundingClientRect(), u = c.clientX - h.left, p = c.clientY - h.top, d = this._proj.scale(), b = this._proj.translate(), m = d * l, y = u - (u - b[0]) * (m / d), w = p - (p - b[1]) * (m / d);
      this._proj.scale(m).translate([y, w]), this._redrawAll();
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
    let f, c, l;
    !Array.isArray(t) && t.frames ? (c = t.lons, l = t.lats, f = t.frames) : f = t;
    let h = 0, u = !1, p = null;
    const d = (S) => {
      const G = f[S], M = c ?? G.lons, v = l ?? G.lats;
      this.clear(i), this[i](M, v, G.field, s), o == null || o(S, G);
    }, b = () => {
      d(h), h = (h + 1) % f.length, !r && h === 0 && y();
    }, m = () => {
      u || (u = !0, b(), p = setInterval(b, a));
    }, y = () => {
      u = !1, clearInterval(p);
    }, w = () => {
      y(), h = 0, this.clear(i);
    }, g = (S) => {
      h = Math.max(0, Math.min(f.length - 1, S)), d(h);
    };
    m();
    const E = { play: m, pause: y, stop: w, seek: g, get frame() {
      return h;
    } };
    return this._activeAnims.push(E), E;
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
    } = n, f = this._NS;
    return this._titleEl || (this._titleEl = document.createElementNS(f, "text"), this._titleEl.setAttribute("class", "tp-title"), this._titleEl.setAttribute("font-family", "system-ui, sans-serif"), this._svg.appendChild(this._titleEl)), this._titleEl.setAttribute("x", i), this._titleEl.setAttribute("y", a), this._titleEl.setAttribute("fill", r), this._titleEl.setAttribute("font-size", s), this._titleEl.setAttribute("text-anchor", o), this._titleEl.textContent = t, this;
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
      const [r, s, o, f] = this._extent, c = Math.min(n, i) * 0.04;
      this._proj.fitExtent(
        [[c, c], [n - c, i - c]],
        { type: "Feature", geometry: {
          type: "Polygon",
          coordinates: [[[r, o], [r, f], [s, f], [s, o], [r, o]]]
        } }
      );
    } else
      this._proj.fitSize([n, i], { type: "Sphere" }), this._proj.rotate(a);
    this._path = Fe().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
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
    ), this._path = Fe().projection(this._proj), this._redrawAll(), this;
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
    const t = Math.min(this._w, Mi), n = Math.round(t * (this._h / this._w)), i = this._w / t, a = this._h / n, r = document.createElement("canvas");
    r.width = t, r.height = n;
    const s = r.getContext("2d"), o = s.createImageData(t, n), f = o.data, c = this._bgImageData.width, l = this._bgImageData.height, h = this._bgImageData.data;
    for (let u = 0; u < n; u++)
      for (let p = 0; p < t; p++) {
        const d = (p + 0.5) * i, b = (u + 0.5) * a;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [G, M] = this._proj.translate(), v = this._proj.scale(), N = d - G, F = b - M;
          if (N * N + F * F > v * v) continue;
        }
        const m = this._proj.invert([d, b]);
        if (!m) continue;
        const [y, w] = m;
        if (!isFinite(y) || !isFinite(w)) continue;
        const g = this._proj([y, w]);
        if (g && (Math.abs(g[0] - d) > 1 || Math.abs(g[1] - b) > 1)) continue;
        const E = Math.round((y + 180) / 360 * (c - 1)), S = Math.round((90 - w) / 180 * (l - 1));
        if (E >= 0 && E < c && S >= 0 && S < l) {
          const G = (S * c + E) * 4, M = (u * t + p) * 4;
          f[M] = h[G], f[M + 1] = h[G + 1], f[M + 2] = h[G + 2], f[M + 3] = 255;
        }
      }
    s.putImageData(o, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(r, 0, 0, this._w, this._h);
  }
  _redrawAll() {
    this._path = Fe().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path(fi()())), this._ctx.clearRect(0, 0, this._w, this._h), this._bgImageData && this._layers.length === 0 && this._drawBackgroundOnly();
    for (const t of this._layers)
      if (t.type === "pcolormesh" || t.type === "contourf") {
        const { lons: n, lats: i, field: a, opts: r } = t, s = Ne(n, i, a, r.vmin ?? null, r.vmax ?? null), o = t.type === "contourf" ? r.levels ?? 12 : null;
        this._rasterize(
          s,
          n,
          i,
          Ct(r.cmap ?? "viridis"),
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
      alpha: f = 0.9,
      vmin: c = null,
      vmax: l = null,
      linewidth: h = 1.2,
      smoothFactor: u = 4,
      chaikin: p = 2
    } = a, { flat: d, nlon: b, nlat: m, minV: y, maxV: w } = Us(t, n, i, c, l), g = w - y || 1, E = s ? Ct(s) : null;
    let S = d, G = b, M = m;
    u > 1 && ({ field: S, nlon: G, nlat: M } = Ds(d, m, b, u));
    const v = Array.isArray(r) ? r : Array.from({ length: r }, (x, j) => y + (j + 0.5) / r * g), N = Ti().size([G, M]).thresholds(v)(S), F = t[t.length - 1] - t[0], k = n[n.length - 1] - n[0], H = this._NS, I = document.createElementNS(H, "g");
    I.setAttribute("opacity", String(f));
    const P = Math.max(100, this._w * 0.25);
    for (const x of N) {
      const j = Math.max(0, Math.min(1, (x.value - y) / g)), J = E ? `rgb(${E(j).join(",")})` : o;
      for (const A of x.coordinates)
        for (let Z of A) {
          p > 0 && (Z = Js(Z, p));
          const V = Z.map(([Y, X]) => [
            t[0] + Y / (G - 1) * F,
            n[0] + X / (M - 1) * k
          ]), K = [];
          let L = [V[0]];
          for (let Y = 0; Y < V.length - 1; Y++) {
            const X = V[Y], Q = V[Y + 1], [$, ct] = Z[Y], [lt, dt] = Z[Y + 1], rt = 0.01;
            if ($ < rt && lt < rt || $ > G - 1 - rt && lt > G - 1 - rt || ct < rt && dt < rt || ct > M - 1 - rt && dt > M - 1 - rt) {
              K.push(L), L = [Q];
              continue;
            }
            const nt = this._proj(X), Tt = this._proj(Q);
            let $t = !1;
            if (nt && Tt && isFinite(nt[0]) && isFinite(nt[1]) && isFinite(Tt[0]) && isFinite(Tt[1])) {
              const te = nt[0] - Tt[0], me = nt[1] - Tt[1];
              te * te + me * me > P * P && ($t = !0);
            } else
              $t = !0;
            $t ? (K.push(L), L = [Q]) : L.push(Q);
          }
          L.length > 0 && K.push(L);
          for (const Y of K) {
            if (Y.length < 2) continue;
            const X = document.createElementNS(H, "path");
            X.setAttribute("d", this._path({ type: "LineString", coordinates: Y })), X.setAttribute("fill", "none"), X.setAttribute("stroke", J), X.setAttribute("stroke-width", String(h)), I.appendChild(X);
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
    const { get: o, nlon: f, nlat: c, minV: l, maxV: h } = t, u = h - l || 1, p = Math.round(Math.max(0, Math.min(1, r)) * 255), d = Math.min(this._w, Mi), b = Math.round(d * (this._h / this._w)), m = this._w / d, y = this._h / b, w = document.createElement("canvas");
    w.width = d, w.height = b;
    const g = w.getContext("2d"), E = g.createImageData(d, b), S = E.data;
    for (let G = 0; G < b; G++)
      for (let M = 0; M < d; M++) {
        const v = (M + 0.5) * m, N = (G + 0.5) * y;
        if (this._projName && this._projName.toLowerCase().includes("orthographic")) {
          const [ct, lt] = this._proj.translate(), dt = this._proj.scale(), rt = v - ct, nt = N - lt;
          if (rt * rt + nt * nt > dt * dt) continue;
        }
        const F = this._proj.invert([v, N]);
        if (!F) continue;
        const [k, H] = F;
        if (!isFinite(k) || !isFinite(H)) continue;
        const I = this._proj([k, H]);
        if (I && (Math.abs(I[0] - v) > 1 || Math.abs(I[1] - N) > 1)) continue;
        const P = this._bgImageData ? this._bgImageData.width : 0, x = this._bgImageData ? this._bgImageData.height : 0, j = this._bgImageData ? this._bgImageData.data : null;
        let J = 15, A = 23, Z = 42;
        if (j) {
          const ct = Math.round((k + 180) / 360 * (P - 1)), lt = Math.round((90 - H) / 180 * (x - 1));
          if (ct >= 0 && ct < P && lt >= 0 && lt < x) {
            const dt = (lt * P + ct) * 4;
            J = j[dt], A = j[dt + 1], Z = j[dt + 2];
          }
        }
        const V = (G * d + M) * 4, K = rn(k, H, n, i, o, f, c);
        if (isNaN(K)) {
          S[V] = J, S[V + 1] = A, S[V + 2] = Z, S[V + 3] = j ? 255 : 0;
          continue;
        }
        let L = (K - l) / u;
        s != null && s > 1 && (L = Math.floor(L * s) / s);
        const [Y, X, Q] = a(Math.max(0, Math.min(1, L))), $ = p / 255;
        S[V] = Math.round(Y * $ + J * (1 - $)), S[V + 1] = Math.round(X * $ + A * (1 - $)), S[V + 2] = Math.round(Q * $ + Z * (1 - $)), S[V + 3] = j ? 255 : p;
      }
    g.putImageData(E, 0, 0), this._ctx.clearRect(0, 0, this._w, this._h), this._ctx.drawImage(w, 0, 0, this._w, this._h);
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
      const [w, g] = this._proj.translate(), E = this._proj.scale(), S = i - w, G = a - g;
      if (S * S + G * G > E * E) {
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
    const f = this._proj([s, o]);
    if (f && (Math.abs(f[0] - i) > 1 || Math.abs(f[1] - a) > 1)) {
      this._tip.style.display = "none";
      return;
    }
    const c = this._fieldData, l = rn(s, o, c.lons, c.lats, c.get, c.nlon, c.nlat);
    if (isNaN(l)) {
      this._tip.style.display = "none";
      return;
    }
    const h = Math.abs(c.maxV - c.minV) < 2 ? 3 : 2, u = l.toFixed(h) + (c.units ? ` ${c.units}` : ""), p = c.name ? `${c.name}: ${u}` : u;
    this._tip.textContent = `${p}
Lat ${o.toFixed(2)}°  Lon ${s.toFixed(2)}°`, this._tip.style.display = "block";
    let d = i + 14, b = a - 8;
    const m = this._tip.offsetWidth, y = this._tip.offsetHeight;
    d + m > this._w && (d = i - m - 8), b + y > this._h && (b = a - y), b < 0 && (b = 4), this._tip.style.left = `${d}px`, this._tip.style.top = `${b}px`;
  }
}
function rn(e, t, n, i, a, r, s) {
  const o = (e - n[0]) / (n[r - 1] - n[0]), f = (t - i[0]) / (i[s - 1] - i[0]);
  if (o < 0 || o > 1 || f < 0 || f > 1) return NaN;
  const c = o * (r - 1), l = f * (s - 1), h = Math.max(0, Math.floor(c)), u = Math.min(h + 1, r - 1), p = Math.max(0, Math.floor(l)), d = Math.min(p + 1, s - 1), b = c - h, m = l - p, y = a(p, h), w = a(p, u), g = a(d, h), E = a(d, u);
  return isNaN(y) || isNaN(w) || isNaN(g) || isNaN(E) ? NaN : y * (1 - b) * (1 - m) + w * b * (1 - m) + g * (1 - b) * m + E * b * m;
}
function Ne(e, t, n, i, a) {
  const r = e.length, s = t.length, f = !Array.isArray(n[0]) && !(n[0] instanceof Float32Array) && !(n[0] instanceof Float64Array) ? (h, u) => n[h * r + u] : (h, u) => n[h][u];
  let c = i, l = a;
  if (c == null || l == null) {
    c = 1 / 0, l = -1 / 0;
    for (let h = 0; h < s; h++)
      for (let u = 0; u < r; u++) {
        const p = f(h, u);
        isNaN(p) || (p < c && (c = p), p > l && (l = p));
      }
  }
  return { get: f, nlon: r, nlat: s, minV: c ?? 0, maxV: l ?? 1 };
}
function Us(e, t, n, i, a) {
  const { get: r, nlon: s, nlat: o, minV: f, maxV: c } = Ne(e, t, n, i, a), l = new Float32Array(o * s);
  for (let h = 0; h < o; h++)
    for (let u = 0; u < s; u++)
      l[h * s + u] = r(h, u);
  return { flat: l, nlon: s, nlat: o, minV: f, maxV: c };
}
function Ds(e, t, n, i) {
  const a = (t - 1) * i + 1, r = (n - 1) * i + 1, s = new Float32Array(a * r);
  for (let o = 0; o < a; o++) {
    const f = o / i, c = Math.min(Math.floor(f), t - 2), l = f - c;
    for (let h = 0; h < r; h++) {
      const u = h / i, p = Math.min(Math.floor(u), n - 2), d = u - p;
      s[o * r + h] = e[c * n + p] * (1 - d) * (1 - l) + e[c * n + (p + 1)] * d * (1 - l) + e[(c + 1) * n + p] * (1 - d) * l + e[(c + 1) * n + (p + 1)] * d * l;
    }
  }
  return { field: s, nlat: a, nlon: r };
}
function Js(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let a = 0; a < t; a++) {
    const r = [], s = n.length - 1;
    for (let o = 0; o < s; o++) {
      const [f, c] = n[o], [l, h] = n[o + 1];
      r.push([0.75 * f + 0.25 * l, 0.75 * c + 0.25 * h]), r.push([0.25 * f + 0.75 * l, 0.25 * c + 0.75 * h]);
    }
    i && r.push(r[0]), n = r;
  }
  return n;
}
const Zs = 1145851988, Os = 1179406420;
async function Ls(e) {
  const t = await ra(e), n = new DataView(t);
  let i = 0;
  const a = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const r = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  if (i += 4, a !== Zs)
    throw new Error(`unpackField: unexpected magic 0x${a.toString(16)} (expected TPLD)`);
  const o = Array.from(new Float32Array(t.slice(i, i + r * 4)));
  i += r * 4;
  const f = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const c = new Float32Array(t.slice(i, i + s * r * 4));
  i += s * r * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const h = JSON.parse(Fn(new Uint8Array(t, i, l)));
  return { lons: o, lats: f, field: c, nlon: r, nlat: s, ...h };
}
async function qs(e) {
  const t = await ra(e), n = new DataView(t);
  let i = 0;
  const a = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const r = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  i += 4;
  const o = n.getUint32(i, !0);
  if (i += 4, a !== Os)
    throw new Error(`unpackFrames: unexpected magic 0x${a.toString(16)} (expected TPLF)`);
  const f = Array.from(new Float32Array(t.slice(i, i + r * 4)));
  i += r * 4;
  const c = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const l = n.getUint32(i, !0);
  i += 4;
  const h = new Uint8Array(t, i, l), u = [];
  let p = 0;
  for (let g = 0; g < o; g++) {
    const E = h[p] | h[p + 1] << 8;
    p += 2, u.push(Fn(h.slice(p, p + E))), p += E;
  }
  i += l;
  const d = s * r, b = new Float32Array(t.slice(i, i + o * d * 4));
  i += o * d * 4;
  const m = n.getUint32(i, !0);
  i += 4;
  const y = JSON.parse(Fn(new Uint8Array(t, i, m))), w = Array.from({ length: o }, (g, E) => ({
    field: b.subarray(E * d, (E + 1) * d),
    coord_value: u[E],
    frame: E
  }));
  return { lons: f, lats: c, nlon: r, nlat: s, frames: w, ...y };
}
async function ra(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let r = 0; r < t.length; r++) n[r] = t.charCodeAt(r);
  const i = new DecompressionStream("gzip"), a = i.writable.getWriter();
  return a.write(n), a.close(), new Response(i.readable).arrayBuffer();
}
const Fn = (e) => new TextDecoder().decode(e);
async function Qs(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const E = await fetch(e);
    if (!E.ok) throw new Error(`unpackGeoTiff: HTTP ${E.status} fetching ${e}`);
    i = await E.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const r = await (await n(i)).getImage(), s = r.getWidth(), o = r.getHeight(), [f, c, l, h] = r.getBoundingBox(), p = (await r.readRasters({ interleave: !1 }))[0], d = r.getGDALNoData(), b = (l - f) / s, m = (h - c) / o, y = Array.from({ length: s }, (E, S) => f + (S + 0.5) * b), w = Array.from({ length: o }, (E, S) => h - (S + 0.5) * m), g = new Float32Array(o * s);
  for (let E = 0; E < g.length; E++) {
    const S = p[E];
    g[E] = d !== null && S === d ? NaN : S;
  }
  return {
    lons: y,
    lats: w,
    field: g,
    nlon: s,
    nlat: o,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
function Xs(e) {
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
const Ys = {
  width: 220,
  height: 12,
  ticks: 5,
  orientation: "horizontal",
  // 'horizontal' | 'vertical'
  background: "rgba(0,0,0,0.55)",
  textColor: "#cbd5e1",
  fontSize: 11
};
class Bs {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...Ys, ...n }, this._build(), this.update(n);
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
    const o = Ct(n), f = this._canvas.getContext("2d"), c = this._canvas.width, l = this._canvas.height;
    f.clearRect(0, 0, c, l);
    const h = this._opts.orientation !== "vertical", u = h ? c : l;
    for (let d = 0; d < u; d++) {
      const b = h ? d / (u - 1) : 1 - d / (u - 1), [m, y, w] = o(b);
      f.fillStyle = `rgb(${m},${y},${w})`, h ? f.fillRect(d, 0, 1, l) : f.fillRect(0, d, c, 1);
    }
    this._ticksEl.replaceChildren();
    const p = Math.abs(a - i) < 2 ? 2 : 1;
    for (let d = 0; d < s; d++) {
      const b = i + d / (s - 1) * (a - i), m = document.createElement("span");
      m.textContent = b.toFixed(p), this._ticksEl.appendChild(m);
    }
    this._labelEl.textContent = r, this._labelEl.style.display = r ? "block" : "none";
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
export {
  Bs as Colorbar,
  Vs as ColormapGroups,
  Qe as Colormaps,
  Ur as ContourLayer,
  Ws as Features,
  dr as FieldLayer,
  zs as GeoMap,
  Ks as GeoSphere,
  Ts as QuiverLayer,
  Xs as fieldExtent,
  Ct as resolveColormap,
  Ls as unpackField,
  qs as unpackFrames,
  Qs as unpackGeoTiff
};
