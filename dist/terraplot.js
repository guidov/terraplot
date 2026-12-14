var xr = (e) => {
  throw TypeError(e);
};
var di = (e, t, n) => t.has(e) || xr("Cannot " + n);
var x = (e, t, n) => (di(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Q = (e, t, n) => t.has(e) ? xr("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), $ = (e, t, n, i) => (di(e, t, "write to private field"), i ? i.call(e, n) : t.set(e, n), n), it = (e, t, n) => (di(e, t, "access private method"), n);
var pi = (e, t, n, i) => ({
  set _(r) {
    $(e, t, r, n);
  },
  get _() {
    return x(e, t, i);
  }
});
import * as P from "three";
import { Controls as sa, Vector3 as ft, MOUSE as xe, TOUCH as ye, Quaternion as Mr, Spherical as kr, Vector2 as jt, Ray as aa, Plane as ca, MathUtils as Uo, InstancedBufferGeometry as la, Float32BufferAttribute as Gr, InstancedInterleavedBuffer as Ti, InterleavedBufferAttribute as we, WireframeGeometry as fa, Box3 as ar, Sphere as Io, ShaderMaterial as ua, ShaderLib as Cn, UniformsUtils as Oo, UniformsLib as Un, Mesh as ha, Vector4 as mn, Line3 as da, Matrix4 as pa } from "three";
const _r = { type: "change" }, cr = { type: "start" }, Do = { type: "end" }, Sn = new aa(), jr = new ca(), ma = Math.cos(70 * Uo.DEG2RAD), lt = new ft(), xt = 2 * Math.PI, tt = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, mi = 1e-6;
class ga extends sa {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, n = null) {
    super(t, n), this.state = tt.NONE, this.target = new ft(), this.cursor = new ft(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: xe.ROTATE, MIDDLE: xe.DOLLY, RIGHT: xe.PAN }, this.touches = { ONE: ye.ROTATE, TWO: ye.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new ft(), this._lastQuaternion = new Mr(), this._lastTargetPosition = new ft(), this._quat = new Mr().setFromUnitVectors(t.up, new ft(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new kr(), this._sphericalDelta = new kr(), this._scale = 1, this._panOffset = new ft(), this._rotateStart = new jt(), this._rotateEnd = new jt(), this._rotateDelta = new jt(), this._panStart = new jt(), this._panEnd = new jt(), this._panDelta = new jt(), this._dollyStart = new jt(), this._dollyEnd = new jt(), this._dollyDelta = new jt(), this._dollyDirection = new ft(), this._mouse = new jt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = ya.bind(this), this._onPointerDown = ba.bind(this), this._onPointerUp = wa.bind(this), this._onContextMenu = Ga.bind(this), this._onMouseWheel = Ea.bind(this), this._onKeyDown = xa.bind(this), this._onTouchStart = Ma.bind(this), this._onTouchMove = ka.bind(this), this._onMouseDown = va.bind(this), this._onMouseMove = Sa.bind(this), this._interceptControlDown = _a.bind(this), this._interceptControlUp = ja.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(_r), this.update(), this.state = tt.NONE;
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
    lt.copy(n).sub(this.target), lt.applyQuaternion(this._quat), this._spherical.setFromVector3(lt), this.autoRotate && this.state === tt.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, r = this.maxAzimuthAngle;
    isFinite(i) && isFinite(r) && (i < -Math.PI ? i += xt : i > Math.PI && (i -= xt), r < -Math.PI ? r += xt : r > Math.PI && (r -= xt), i <= r ? this._spherical.theta = Math.max(i, Math.min(r, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + r) / 2 ? Math.max(i, this._spherical.theta) : Math.min(r, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let o = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const s = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), o = s != this._spherical.radius;
    }
    if (lt.setFromSpherical(this._spherical), lt.applyQuaternion(this._quatInverse), n.copy(this.target).add(lt), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let s = null;
      if (this.object.isPerspectiveCamera) {
        const a = lt.length();
        s = this._clampDistance(a * this._scale);
        const l = a - s;
        this.object.position.addScaledVector(this._dollyDirection, l), this.object.updateMatrixWorld(), o = !!l;
      } else if (this.object.isOrthographicCamera) {
        const a = new ft(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const l = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), o = l !== this.object.zoom;
        const f = new ft(this._mouse.x, this._mouse.y, 0);
        f.unproject(this.object), this.object.position.sub(f).add(a), this.object.updateMatrixWorld(), s = lt.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      s !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position) : (Sn.origin.copy(this.object.position), Sn.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Sn.direction)) < ma ? this.object.lookAt(this.target) : (jr.setFromNormalAndCoplanarPoint(this.object.up, this.target), Sn.intersectPlane(jr, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const s = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), s !== this.object.zoom && (this.object.updateProjectionMatrix(), o = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, o || this._lastPosition.distanceToSquared(this.object.position) > mi || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > mi || this._lastTargetPosition.distanceToSquared(this.target) > mi ? (this.dispatchEvent(_r), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? xt / 60 * this.autoRotateSpeed * t : xt / 60 / 60 * this.autoRotateSpeed;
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
    lt.setFromMatrixColumn(n, 0), lt.multiplyScalar(-t), this._panOffset.add(lt);
  }
  _panUp(t, n) {
    this.screenSpacePanning === !0 ? lt.setFromMatrixColumn(n, 1) : (lt.setFromMatrixColumn(n, 0), lt.crossVectors(this.object.up, lt)), lt.multiplyScalar(t), this._panOffset.add(lt);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, n) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const r = this.object.position;
      lt.copy(r).sub(this.target);
      let o = lt.length();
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
    this._rotateLeft(xt * this._rotateDelta.x / n.clientHeight), this._rotateUp(xt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(xt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-xt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(xt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-xt * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), n = !0;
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
    this._rotateLeft(xt * this._rotateDelta.x / n.clientHeight), this._rotateUp(xt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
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
    n === void 0 && (n = new jt(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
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
function ba(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function ya(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function wa(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Do), this.state = tt.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function va(e) {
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
    case xe.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = tt.DOLLY;
      break;
    case xe.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = tt.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = tt.ROTATE;
      }
      break;
    case xe.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = tt.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = tt.PAN;
      }
      break;
    default:
      this.state = tt.NONE;
  }
  this.state !== tt.NONE && this.dispatchEvent(cr);
}
function Sa(e) {
  switch (this.state) {
    case tt.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case tt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case tt.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function Ea(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== tt.NONE || (e.preventDefault(), this.dispatchEvent(cr), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Do));
}
function xa(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Ma(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case ye.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = tt.TOUCH_ROTATE;
          break;
        case ye.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = tt.TOUCH_PAN;
          break;
        default:
          this.state = tt.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case ye.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = tt.TOUCH_DOLLY_PAN;
          break;
        case ye.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = tt.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = tt.NONE;
      }
      break;
    default:
      this.state = tt.NONE;
  }
  this.state !== tt.NONE && this.dispatchEvent(cr);
}
function ka(e) {
  switch (this._trackPointer(e), this.state) {
    case tt.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case tt.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case tt.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case tt.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = tt.NONE;
  }
}
function Ga(e) {
  this.enabled !== !1 && e.preventDefault();
}
function _a(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function ja(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function I(e) {
  const t = atob(e), n = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
  return n;
}
function O(e) {
  return (t) => {
    const n = Math.max(0, Math.min(1, t)) * 255, i = Math.floor(n), r = n - i, o = Math.min(i + 1, 255);
    return [
      Math.round(e[i * 3] * (1 - r) + e[o * 3] * r),
      Math.round(e[i * 3 + 1] * (1 - r) + e[o * 3 + 1] * r),
      Math.round(e[i * 3 + 2] * (1 - r) + e[o * 3 + 2] * r)
    ];
  };
}
const gi = {
  algae: O(I("1/nQ1vjO1PfN0/bL0vXK0fTIz/THzvPFzfLEzPHDyvDBye/AyO6+x+29xey7xOu6w+u5wuq3wOm2v+i0vuezveaxu+WwuuSvueStuOOstuKrteGptOCost+msd6lsN6kr92irdyhrNugq9qeqtqdqNmcp9iapteZpNaYo9WWotWVoNSUn9OSntKRndGQm9GPmtCNmc+Ml86Lls2Klc2Ik8yHksuGkcqFj8qDjsmCjMiBi8eAisd+iMZ9h8V8hcR7hMR6g8N5gcJ3gMF2fsF1fcB0e79zer5yeL5xd71vdbxudLttcrtscbprb7lqbrlpbLhoa7dnabZmZ7ZlZrVkZLRjYrRiYbNhX7JgXbJfW7FeWrBdWK9dVq9cVK5bUq1aUK1ZTqxZTKtYSqtXSKpXRqlWRKhVQqhVP6dUPaZUO6ZUOaVTN6RTNKNTMqNSMKJSLqFSLKBSKqBSKJ9RJp5RJJ1RIpxRIJxRHptRHJpRG5lRGZhRGJdQFpZQFZZQE5VQEpRQEJNQD5JQDpFQDZBPDI9PC49PCo5PCY1PCYxPCItOCIpOB4lOB4hOB4dNB4ZNB4ZNB4VNB4RNB4NMB4JMCIFMCIBLCH9LCX5LCX1LCnxKCnxKC3tKC3pJDHlJDHhJDXdIDXZIDnVIDnRHD3NHD3NHEHJGEHFGEXBFEW9FEm5FEm1EEmxEE2tDE2pDFGpDFGlCFGhCFWdBFWZBFWVAFmRAFmNAFmI/F2I/F2E+F2A+F189GF49GF08GFw8GFs7GFs7GVo6GVk6GVg5GVc5GVY4GVU4GVQ3GVQ3GlM2GlI1GlE1GlA0Gk80Gk4zGk0zGk0yGkwyGksxGkowGkkwGkgvGkcvGkcuGkYuGkUtGkQsGkMsGUIrGUErGUAqGUApGT8pGT4oGT0nGTwnGDsmGDsmGDolGDkkGDgkGDcjFzYiFzUiFzUhFzQgFzMgFjIfFjEeFjAeFi8dFS8cFS4cFS0bFCwaFCsaFCoZFCkYEykYEygXEycWEiYWEiUVEiQU")),
  algae_r: O(I("EiQUEiUVEiYWEycWEygXEykYFCkYFCoZFCsaFCwaFS0bFS4cFS8cFi8dFjAeFjEeFjIfFzMgFzQgFzUhFzUiFzYiGDcjGDgkGDkkGDolGDsmGDsmGTwnGT0nGT4oGT8pGUApGUAqGUErGUIrGkMsGkQsGkUtGkYuGkcuGkcvGkgvGkkwGkowGksxGkwyGk0yGk0zGk4zGk80GlA0GlE1GlI1GlM2GVQ3GVQ3GVU4GVY4GVc5GVg5GVk6GVo6GFs7GFs7GFw8GF08GF49F189F2A+F2E+F2I/FmI/FmNAFmRAFWVAFWZBFWdBFGhCFGlCFGpDE2pDE2tDEmxEEm1EEm5FEW9FEXBFEHFGEHJGD3NHD3NHDnRHDnVIDXZIDXdIDHhJDHlJC3pJC3tKCnxKCnxKCX1LCX5LCH9LCIBLCIFMB4JMB4NMB4RNB4VNB4ZNB4ZNB4dNB4hOB4lOCIpOCItOCYxPCY1PCo5PC49PDI9PDZBPDpFQD5JQEJNQEpRQE5VQFZZQFpZQGJdQGZhRG5lRHJpRHptRIJxRIpxRJJ1RJp5RKJ9RKqBSLKBSLqFSMKJSMqNSNKNTN6RTOaVTO6ZUPaZUP6dUQqhVRKhVRqlWSKpXSqtXTKtYTqxZUK1ZUq1aVK5bVq9cWK9dWrBdW7FeXbJfX7JgYbNhYrRiZLRjZrVkZ7ZlabZma7dnbLhobrlpb7lqcbprcrtsdLttdbxud71veL5xer5ye79zfcB0fsF1gMF2gcJ3g8N5hMR6hcR7h8V8iMZ9isd+i8eAjMiBjsmCj8qDkcqFksuGk8yHlc2Ils2Kl86Lmc+MmtCNm9GPndGQntKRn9OSoNSUotWVo9WWpNaYpteZp9iaqNmcqtqdq9qerNugrdyhr92isN6ksd6lst+mtOCoteGptuKruOOsueStuuSvu+Wwveaxvuezv+i0wOm2wuq3w+u5xOu6xey7x+29yO6+ye/AyvDBzPHDzfLEzvPFz/TH0fTI0vXK0/bL1PfN1vjO1/nQ")),
  amp: O(I("8e3s8ezr8Ovp7+no7+jn7ufl7ubk7eXj7ePh7OLg7OHe6+Dd69/c6t3a6tzZ6dvX6drW6dnU6NjT6NbS59XQ59TP5tPN5tLM5tHK5c/J5c7I5M3G5MzF5MvD48nC48jA4se/4sa94sW84cS74cO54cG44MC24L+1376z372y37yw3rqv3rmu3ris3ber3bap3bWo3LSm3LKl3LGj27Ci26+h266f2q2e2qyc2aqb2amZ2aiY2KeW2KaV2KWU16SS16KR16GP1qCO1p+M1p6L1Z2J1ZyI1ZqH1JmF1JiE1JeC05aB05V/05R+0pJ90pF70pB60Y940Y530Y120Ix00Itz0Ilxz4hwz4dvz4ZtzoVszoRqzYNpzYFozYBmzH9lzH5kzH1iy3xhy3pgy3leynhdyndbyXZayXVZyXRXyHJWyHFVyHBUx29Sx25Rxm1QxmtOxmpNxWlMxWhKxWdJxGVIxGRHw2NGw2JEw2FDwl9Cwl5BwV0/wVw+wFs9wFk8wFg7v1c6v1Y5vlQ4vlM2vVI1vVE0vU8zvE4yvE0xu0wwu0owukkvukguuUYtuUUsuEQruEIrt0Eqt0Aptj8ptT0otTwntDsntDkmszgmsjcmsjUlsTQlsDMlsDElrzAkri8kri0krSwkrCskqyokqigkqickqSYkqCUkpyQkpiIlpSElpCAlox8loh4loR0loBwmnxsmnhomnRkmnBgnmxcnmhYnmRUnmBUnlxQolRMolBMokxIokhEokREpkBApjhApjRApjA8piw8piQ8piA8phw4phQ4phA4pgw4pgQ4pgA4pfw4pfQ4pfA4pew4peQ4peA4odw4odQ4odA4ocw4ncQ4ncA4nbw4mbQ4mbA8maw8laQ8laA8lZw8kZQ8kZA4jYw4jYQ4iYA4iXw4hXQ4hXA4hWw4gWg4fWA4fVw4eVg4eVA0dUw0dUg0cUQ0cTw0bTg0aTQwaSwwZSgwZSQwYSAsXRgsXRQsWRAsWQwoVQQoUQAoUPwoTPQkSPAkS")),
  amp_r: O(I("PAkSPQkSPwoTQAoUQQoUQwoVRAsWRQsWRgsXSAsXSQwYSgwZSwwZTQwaTg0aTw0bUQ0cUg0cUw0dVA0dVg4eVw4eWA4fWg4fWw4gXA4hXQ4hXw4hYA4iYQ4iYw4jZA4jZQ8kZw8kaA8laQ8law8lbA8mbQ4mbw4mcA4ncQ4ncw4ndA4odQ4odw4oeA4oeQ4pew4pfA4pfQ4pfw4pgA4pgQ4pgw4phA4phQ4phw4piA8piQ8piw8pjA8pjRApjhApkBApkREpkhEokxIolBMolRMolxQomBUnmRUnmhYnmxcnnBgnnRkmnhomnxsmoBwmoR0loh4lox8lpCAlpSElpiIlpyQkqCUkqSYkqickqigkqyokrCskrSwkri0kri8krzAksDElsDMlsTQlsjUlsjcmszgmtDkmtDsntTwntT0otj8pt0Apt0EquEIruEQruUUsuUYtukguukkvu0owu0wwvE0xvE4yvU8zvVE0vVI1vlM2vlQ4v1Y5v1c6wFg7wFk8wFs9wVw+wV0/wl5Bwl9Cw2FDw2JEw2NGxGRHxGVIxWdJxWhKxWlMxmpNxmtOxm1Qx25Rx29SyHBUyHFVyHJWyXRXyXVZyXZayndbynhdy3ley3pgy3xhzH1izH5kzH9lzYBmzYFozYNpzoRqzoVsz4Ztz4dvz4hw0Ilx0Itz0Ix00Y120Y530Y940pB60pF70pJ905R+05V/05aB1JeC1JiE1JmF1ZqH1ZyI1Z2J1p6L1p+M1qCO16GP16KR16SS2KWU2KaV2KeW2aiY2amZ2aqb2qyc2q2e266f26+h27Ci3LGj3LKl3LSm3bWo3bap3ber3ris3rmu3rqv37yw372y376z4L+14MC24cG44cO54cS74sW84sa94se/48jA48nC5MvD5MzF5M3G5c7I5c/J5tHK5tLM5tPN59TP59XQ6NbS6NjT6dnU6drW6dvX6tzZ6t3a69/c6+Dd7OHe7OLg7ePh7eXj7ubk7ufl7+jn7+no8Ovp8ezr8e3s")),
  balance: O(I("GBxDGR5GGh9JGyFMHCJPHSNSHiVVHyZYICdbISlfISpiIitlIy1pJC5sJS9vJTBzJjJ2JzN6JzR9KDaBKDeEKTiIKTqMKTuPKTyTKT6XKT+aKUCeKUKiKEOlJ0WpJkesJUiwI0qzIUy2H064HFC6GVK8FlW9E1e+EFm+DVu+DF6+CmC+CmK+CmS+C2a9DWi9D2q9EWy8E268FnC8GXK7G3S7Hna7IXi7I3q6Jnu6KX26K3+6LoG6MIO6M4S6Noa6OIi6O4m6Pou6QI26Q4+6RpC6SJK6S5S6TpW6UZe6U5m6Vpq7WZy7XJ27X5+7YqC7ZaK8aKS8a6W8bqe9cai9daq+eKu+e6y/fq6/ga/AhbHAiLLBi7TCjrXDkbfDlLjEmLrFm7vGnrzHob7IpL/Jp8HKqsLLrcTMsMXNs8fOtsnPucrQvMzSv83Twc/UxNDVx9LXytTYzdXZ0Nfa09nc1drd2Nze297g3uDh4eHj4+Pk5uXm6efn6+np7urq8ezs8ezr8Orp7+jm7uXj7ePg7ODe697b6tzY6dnV6NfS59XP5tLN5dDK5c7H5MvE48nB4se+4cS74cK44MC1372y37uw3rmt3baq3LSn3LKk26+h2q2e2qub2amY2KaW2KST16KQ1p+N1p2K1ZuH1JmE05aB05R/0pJ80Y950Y120Itzz4lwz4ZuzoRrzYJozX9lzH1jy3tgynldynZbyXRYyHJVx29Tx21QxmtNxWhLxGZIw2NGw2FDwl9BwVw/wFo8v1c6vlU4vlI2vVA0vE0yu0swukguuUUsuEMrt0Aptj0otDsnszgmsjUlsTMlrzAkri4krCskqykkqSYkpyQkpSElox8loR0lnxsmnRkmmxcnmRYnlxQolBMokhIokBApjRApiw8piA8phg4pgw4pgA4pfg4pew4peA4odg4ocw4ncA4nbQ4maw8laA8lZQ8kYw4jYA4iXg4hWw4gWA4fVg4eUw0dUQ0cTg0bSwwZSQwYRgsXRAsWQQoUPwoTPAkS")),
  balance_r: O(I("PAkSPwoTQQoURAsWRgsXSQwYSwwZTg0bUQ0cUw0dVg4eWA4fWw4gXg4hYA4iYw4jZQ8kaA8law8lbQ4mcA4ncw4ndg4oeA4oew4pfg4pgA4pgw4phg4piA8piw8pjRApkBApkhIolBMolxQomRYnmxcnnRkmnxsmoR0lox8lpSElpyQkqSYkqykkrCskri4krzAksTMlsjUlszgmtDsntj0ot0ApuEMruUUsukguu0swvE0yvVA0vlI2vlU4v1c6wFo8wVw/wl9Bw2FDw2NGxGZIxWhLxmtNx21Qx29TyHJVyXRYynZbynldy3tgzH1jzX9lzYJozoRrz4Zuz4lw0Itz0Y120Y950pJ805R/05aB1JmE1ZuH1p2K1p+N16KQ2KST2KaW2amY2qub2q2e26+h3LKk3LSn3baq3rmt37uw372y4MC14cK44cS74se+48nB5MvE5c7H5dDK5tLN59XP6NfS6dnV6tzY697b7ODe7ePg7uXj7+jm8Orp8ezr8ezs7urq6+np6efn5uXm4+Pk4eHj3uDh297g2Nze1drd09nc0NfazdXZytTYx9LXxNDVwc/Uv83TvMzSucrQtsnPs8fOsMXNrcTMqsLLp8HKpL/Job7InrzHm7vGmLrFlLjEkbfDjrXDi7TCiLLBhbHAga/Afq6/e6y/eKu+daq+cai9bqe9a6W8aKS8ZaK8YqC7X5+7XJ27WZy7Vpq7U5m6UZe6TpW6S5S6SJK6RpC6Q4+6QI26Pou6O4m6OIi6Noa6M4S6MIO6LoG6K3+6KX26Jnu6I3q6IXi7Hna7G3S7GXK7FnC8E268EWy8D2q9DWi9C2a9CmS+CmK+CmC+DF6+DVu+EFm+E1e+FlW9GVK8HFC6H064IUy2I0qzJUiwJkesJ0WpKEOlKUKiKUCeKT+aKT6XKTyTKTuPKTqMKTiIKDeEKDaBJzR9JzN6JjJ2JTBzJS9vJC5sIy1pIitlISpiISlfICdbHyZYHiVVHSNSHCJPGyFMGh9JGR5GGBxD")),
  curl: O(I("FR1EFR9FFiFGFiNHFyVIFydJGClKGCtLGC1MGS9NGTFPGjNQGjVRGjdSGzhTGzpUGzxWGz5XHEBYHEJZHENaHEVbHEddHEleHEtfHE1gHE5hHFBiHFJkHFRlG1ZmG1hnG1loGltpGl1qGl9rGWFsGGNtGGVuF2dvF2hwFmpxFWxyFG5zFHB0E3J1EnR2EnZ2EXh3EXl4EXt5EX15EX96EoF7E4N7FIV8Fod8GIh9Gop9HYx+H45+Io9+JpF/KZN/LZWAMJaANJiAOJmBPJuBQJyCRJ6CSJ+DTKGDUKKEVKSEWKWFXKeGYKiHZKmIaKuJbKyKb66Lc6+Md7CNerKPfrOQgrSRhbaTibeUjLiWkLqYk7uZlr2bmr6dnb+foMGho8Kjp8SlqsWnrcapsMirs8mttsuwucyyvM60wM+3w9G5xdK8yNS+y9bBztfD0dnG1NrI19zL2t7O3d/R4OHT4uPW5eXZ6Obc6+jf7urh8Ozk8+7n9u/q+fHt+/Pw/vXz/fX0/PPw+/Dt+u7q+Ozm9+nj9ufg9eTc9OLZ89/W8t3S8drP8NjM79XI79PF7tDC7c6+7Mu768m468a16sSy6cGv6L+r6L2o57ql5rii5rWf5bOc5LCa5K6X46uU46mR4qaO4aSM4aGJ4J6H35yE35mC3peA3ZR93ZJ73I9524132op12oh02YVy2INw14Bv1n5t1Xts1Hlr03Zp0nRo0XJn0G9mz21mzmplzGhky2ZkymNjyGFix19ixl1ixFphw1hhwVZhwFRhvlJgvFBgu05guUxgt0pgtUhgtEZgskRgsEJgrkBgrD5gqjxgqDpgpjhgpDdgojVgoDNgnjFgnDBgmi5gmCxhlithlClhkShgjyZgjSVgiyNgiCJghiFghB9ggR5ffx1ffBxfehtedxpedRldchhccBhcbRdbahZaaBZZZRVYYxVXYBRVXRRUWxRSWBNRVRNPUxNOUBJMTRJKSxJISBFGRhFEQxBCQBBAPg8+Ow88OQ46Ng43NA01")),
  curl_r: O(I("NA01Ng43OQ46Ow88Pg8+QBBAQxBCRhFESBFGSxJITRJKUBJMUxNOVRNPWBNRWxRSXRRUYBRVYxVXZRVYaBZZahZabRdbcBhcchhcdRlddxpeehtefBxffx1fgR5fhB9ghiFgiCJgiyNgjSVgjyZgkShglClhlithmCxhmi5gnDBgnjFgoDNgojVgpDdgpjhgqDpgqjxgrD5grkBgsEJgskRgtEZgtUhgt0pguUxgu05gvFBgvlJgwFRhwVZhw1hhxFphxl1ix19iyGFiymNjy2ZkzGhkzmplz21m0G9m0XJn0nRo03Zp1Hlr1Xts1n5t14Bv2INw2YVy2oh02op124133I953ZJ73ZR93peA35mC35yE4J6H4aGJ4aSM4qaO46mR46uU5K6X5LCa5bOc5rWf5rii57ql6L2o6L+r6cGv6sSy68a168m47Mu77c6+7tDC79PF79XI8NjM8drP8t3S89/W9OLZ9eTc9ufg9+nj+Ozm+u7q+/Dt/PPw/fX0/vXz+/Pw+fHt9u/q8+7n8Ozk7urh6+jf6Obc5eXZ4uPW4OHT3d/R2t7O19zL1NrI0dnGztfDy9bByNS+xdK8w9G5wM+3vM60ucyytsuws8mtsMirrcapqsWnp8Slo8KjoMGhnb+fmr6dlr2bk7uZkLqYjLiWibeUhbaTgrSRfrOQerKPd7CNc6+Mb66LbKyKaKuJZKmIYKiHXKeGWKWFVKSEUKKETKGDSJ+DRJ6CQJyCPJuBOJmBNJiAMJaALZWAKZN/JpF/Io9+H45+HYx+Gop9GIh9Fod8FIV8E4N7EoF7EX96EX15EXt5EXl4EXh3EnZ2EnR2E3J1FHB0FG5zFWxyFmpxF2hwF2dvGGVuGGNtGWFsGl9rGl1qGltpG1loG1hnG1ZmHFRlHFJkHFBiHE5hHE1gHEtfHEleHEddHEVbHENaHEJZHEBYGz5XGzxWGzpUGzhTGjdSGjVRGjNQGTFPGS9NGC1MGCtLGClKFydJFyVIFiNHFiFGFR9FFR1E")),
  deep: O(I("/f7M+/3L+fzK9/vI9frH8/rG8fnF7/jE7ffD6/fB6fbA5/W/5fS+4/S94fO83/K73fK62/G52fC41++31O+20u610O20zuyzzOyzyuuyyOqxxuqwxOmvweivv+euveetu+asueWst+WrteSqsuOqsOKpruKprOGoquCop+Cnpd+no96mod2mn92lnNylmtulmNqkltqklNmkktikkNekjdeji9ajidWjh9SjhdOjg9OjgdKjf9GjfdCjfM+jes6jeM6jds2jdcyjc8ujccqjcMmjbsijbceja8ajasWkacSkZ8OkZsKkZcKkZMGkY8CkYr+kYb6kYL2kX7ykXrukXbqkXLmkW7ikWrekWrakWbSkWLOkWLKkV7GkVrCkVq+kVa6jVa2jVKyjU6ujU6qjUqmjUqijUaejUaaiUaWiUKSiUKOiT6KiT6GiT6CiTp+hTp6hTZ2hTZyhTZuhTJqgTJmgS5igS5egS5agSpWfSpSfSpOfSZKfSZGeSZCeSI+eSI6eSI2dR4ydR4udR4qdRomdRoicRoecRYacRYWcRYSbRIObRIKbRIGbRICbQ3+aQ36aQ32aQnyaQnuZQnqZQnmZQXiZQXeZQXaYQHWYQHSYQHOYQHKYQHGXP3CXP2+XP26XP22XP2yWPmuWPmqWPmmWPmiWPmeVPmaVPmWVPmSVPmOUPmKUPmGUPmCUPl+TPl6TPlyTPluTPlqSPlmSPliSPleRPlaRP1WQP1SQP1OPP1KPP1COQE+NQE6NQE2MQEyLQUuKQUqJQUmIQUiHQUeFQUaEQUWDQUSBQkOAQUJ+QUF9QUB7QUB6QT94QT52QT11QDxzQDxxQDtwQDpuPzlsPzhrPzhpPjdnPjZmPTVkPTViPTRhPDNfPDJdOzJcOzFaOjBYOjBXOS9VOS5UOC1SOC1RNyxPNitNNipMNSpKNSlJNChHNChGMydEMiZDMiVBMSVAMCQ+MCM9LyI7LyI6LiE5LSA3LR82LB80Kx4zKx0yKhwwKRwvKBstKBos")),
  deep_r: O(I("KBosKBstKRwvKhwwKx0yKx4zLB80LR82LSA3LiE5LyI6LyI7MCM9MCQ+MSVAMiVBMiZDMydENChGNChHNSlJNSpKNipMNitNNyxPOC1ROC1SOS5UOS9VOjBXOjBYOzFaOzJcPDJdPDNfPTRhPTViPTVkPjZmPjdnPzhpPzhrPzlsQDpuQDtwQDxxQDxzQT11QT52QT94QUB6QUB7QUF9QUJ+QkOAQUSBQUWDQUaEQUeFQUiHQUmIQUqJQUuKQEyLQE2MQE6NQE+NP1COP1KPP1OPP1SQP1WQPlaRPleRPliSPlmSPlqSPluTPlyTPl6TPl+TPmCUPmGUPmKUPmOUPmSVPmWVPmaVPmeVPmiWPmmWPmqWPmuWP2yWP22XP26XP2+XP3CXQHGXQHKYQHOYQHSYQHWYQXaYQXeZQXiZQnmZQnqZQnuZQnyaQ32aQ36aQ3+aRICbRIGbRIKbRIObRYSbRYWcRYacRoecRoicRomdR4qdR4udR4ydSI2dSI6eSI+eSZCeSZGeSZKfSpOfSpSfSpWfS5agS5egS5igTJmgTJqgTZuhTZyhTZ2hTp6hTp+hT6CiT6GiT6KiUKOiUKSiUaWiUaaiUaejUqijUqmjU6qjU6ujVKyjVa2jVa6jVq+kVrCkV7GkWLKkWLOkWbSkWrakWrekW7ikXLmkXbqkXrukX7ykYL2kYb6kYr+kY8CkZMGkZcKkZsKkZ8OkacSkasWka8ajbcejbsijcMmjccqjc8ujdcyjds2jeM6jes6jfM+jfdCjf9GjgdKjg9OjhdOjh9SjidWji9ajjdejkNekktiklNmkltqkmNqkmtulnNyln92lod2mo96mpd+np+CnquCorOGoruKpsOKpsuOqteSqt+WrueWsu+asveetv+euweivxOmvxuqwyOqxyuuyzOyzzuyz0O200u611O+21++32fC42/G53fK63/K74fO84/S95fS+5/W/6fbA6/fB7ffD7/jE8fnF8/rG9frH9/vI+fzK+/3L/f7M")),
  delta: O(I("ESBAEiFDFCJGFSRJFiVMFydQGShTGilWGypaHCxdHi1gHy5kIDBnITFrIjJvIzNyJDV2JTZ6JTd+JjiCJjqGJzuKJz2NJj6RJUCUJEKXI0SYIUeaIEmbH0ubHk2cHVCcHFKdHFSdG1adG1ieG1qeG1yeG16fG2CfG2OfG2WfHGegHGmgHWqgHmyhHm6hH3CiIHKiIXSiInajI3ijJHqkJXykJn6lJ4ClKIKmKoSmK4WmLIenLomnL4uoMI2oMo+pM5GpNZOqN5WqOJerOpirPJqsPpysQJ6tQqCtRaKuR6OuSqWuTaevUKmvU6qwVqywWq6wXa+xYbGxZbOyabSzbbazcbe0dbi1ebq1fbu2gb23hL64iMC5jMG6kMO8lMS9l8W+m8e/nsjBosrCpsvDqc3ErM7GsNDHs9LJt9PKutXMvdbNwdjOxNrQx9vRyt3Tzd/U0eDW1OLX1+TZ2uba3efb4Ond4+ve5u3f6u/g7fHi8PPj8/Xj9vfk+vjl/frm//zM/frI/PfE+vW/+fO7+PC39u6y9euu9Omq8uem8eSh8OKd7uCZ7d6U69yQ6tmM6NeH59WD5dN/5NF64s924M1x38tt3clp28dk2cVg18Rc1cJY0sBT0L5Pzr1Ly7tHyLpDxrg/w7c8wLU4vbQ0urMxt7EutLAqsa8nrq0kq6whqKsepKoboagYnqcWmqYTl6URk6QOkKIMjKEKiaAJhZ8Hgp4GfpwGe5sGd5oGdJkGcJgHbJYHaZUIZZQKYZILXpENWpAOV48QU40RT4wTTIsVSIkWRIgYQYYZPYUbOoMcNoIdM4AfL38gLH0hKXwiJnokInklH3cmHXUnGnQnF3IoFXApE24qEW0qD2srDWkrDGcsC2UsC2QsC2ItC2AtC14tDFwtDVotDlgtD1YsD1UsEFMsEVEsEk8rE00rFEsqFUkqFkcpFkUoF0MnF0EnGEAmGD4lGTwkGTojGTgiGTYhGTQfGTIeGTAdGS4cGSwaGSsZGCkXGCcWGCUUFyMT")),
  delta_r: O(I("FyMTGCUUGCcWGCkXGSsZGSwaGS4cGTAdGTIeGTQfGTYhGTgiGTojGTwkGD4lGEAmF0EnF0MnFkUoFkcpFUkqFEsqE00rEk8rEVEsEFMsD1UsD1YsDlgtDVotDFwtC14tC2AtC2ItC2QsC2UsDGcsDWkrD2srEW0qE24qFXApF3IoGnQnHXUnH3cmInklJnokKXwiLH0hL38gM4AfNoIdOoMcPYUbQYYZRIgYSIkWTIsVT4wTU40RV48QWpAOXpENYZILZZQKaZUIbJYHcJgHdJkGd5oGe5sGfpwGgp4GhZ8HiaAJjKEKkKIMk6QOl6URmqYTnqcWoagYpKobqKseq6whrq0ksa8ntLAqt7EuurMxvbQ0wLU4w7c8xrg/yLpDy7tHzr1L0L5P0sBT1cJY18Rc2cVg28dk3clp38tt4M1x4s925NF65dN/59WD6NeH6tmM69yQ7d6U7uCZ8OKd8eSh8uem9Omq9euu9u6y+PC3+fO7+vW//PfE/frI//zM/frm+vjl9vfk8/Xj8PPj7fHi6u/g5u3f4+ve4Ond3efb2uba1+TZ1OLX0eDWzd/Uyt3Tx9vRxNrQwdjOvdbNutXMt9PKs9LJsNDHrM7Gqc3EpsvDosrCnsjBm8e/l8W+lMS9kMO8jMG6iMC5hL64gb23fbu2ebq1dbi1cbe0bbazabSzZbOyYbGxXa+xWq6wVqywU6qwUKmvTaevSqWuR6OuRaKuQqCtQJ6tPpysPJqsOpirOJerN5WqNZOqM5GpMo+pMI2oL4uoLomnLIenK4WmKoSmKIKmJ4ClJn6lJXykJHqkI3ijInajIXSiIHKiH3CiHm6hHmyhHWqgHGmgHGegG2WfG2OfG2CfG16fG1yeG1qeG1ieG1adHFSdHFKdHVCcHk2cH0ubIEmbIUeaI0SYJEKXJUCUJj6RJz2NJzuKJjqGJjiCJTd+JTZ6JDV2IzNyIjJvITFrIDBnHy5kHi1gHCxdGypaGilWGShTFydQFiVMFSRJFCJGEiFDESBA")),
  dense: O(I("5vHx5PDw4+/v4e7v3+3u3e3t3Ozt2uvs2Ors1+nr1enr0+jq0efq0ObpzuXpzOToy+ToyePox+LnxuHnxODmwt/mwd/mv97mvt3lvNzlutvludrkt9rkttnktNjkstfksdbjr9XjrtTjrNTjq9PjqdLjqNHjptDjpc/io87ios7ioM3in8zinsvinMrim8nimsjimMfil8bilsXilMXik8TiksPikMLij8HijsDijb/ijL7iir3jibzjiLvjh7rjhrnjhbjjhLfjg7bjgrXjgbTjgLPjf7Ljf7HkfrDkfa/kfK7ke63ke6zkeqvkearkeankeKjkeKfkd6bkd6XkdqTldqPldaHldaDldZ/ldZ7ldJ3ldJzkdJvkdJrkdJjkc5fkc5bkc5Xkc5Tkc5Pjc5Hjc5Djc4/jc47idI3idIvidIridInhdIjhdIfgdIXgdYTfdYPfdYLedYHedX/ddX7ddn3cdnzcdnvbdnnadnjad3fZd3bYd3XXd3PXd3LWeHHVeHDUeG/TeG7SeGzSeGvReGrQeWnPeWjOeWbNeWXMeWTLeWPKeWLJeWHIeWDHeV7FeV3EeVzDeVvCeVrBeVnAeVi/eVe9eVa8eVS7eVO6eVK4eVG3eVC2eU+1eE6zeE2yeEyxeEuveEqueEmtd0ird0eqd0apd0Wnd0OmdkKldkGjdkCidj+gdT6fdT2ddTycdDubdDuZdDqYczmWcziVczeTcjaScjWQcjSPcTONcTKMcDGKcDCIby+Hby6Fbi2Ebi2CbSyBbSt/bCp+bCl8ayh6ayh5aid3aiZ1aSV0aCRyaCRxZyNvZyJtZiFsZSFqZSBoZB9nYx9lYh5jYh1iYR1gYBxeXxtdXxtbXhpZXRpYXBlWWxlUWhhTWhhRWRdQWBdOVxZMVhZLVRZJVBVIUxVGUhVEURRDUBRBTxRAThM+TRM9SxM7ShM6SRI4SBI3RxI2RhI0RREzRBEyQhEwQREvQBAuPxAtPhArPBAqOw8pOg8oOQ8nOA8lNg4k")),
  dense_r: O(I("Ng4kOA8lOQ8nOg8oOw8pPBAqPhArPxAtQBAuQREvQhEwRBEyRREzRhI0RxI2SBI3SRI4ShM6SxM7TRM9ThM+TxRAUBRBURRDUhVEUxVGVBVIVRZJVhZLVxZMWBdOWRdQWhhRWhhTWxlUXBlWXRpYXhpZXxtbXxtdYBxeYR1gYh1iYh5jYx9lZB9nZSBoZSFqZiFsZyJtZyNvaCRxaCRyaSV0aiZ1aid3ayh5ayh6bCl8bCp+bSt/bSyBbi2Cbi2Eby6Fby+HcDCIcDGKcTKMcTONcjSPcjWQcjaSczeTcziVczmWdDqYdDuZdDubdTycdT2ddT6fdj+gdkCidkGjdkKld0Omd0Wnd0apd0eqd0ireEmteEqueEuveEyxeE2yeE6zeU+1eVC2eVG3eVK4eVO6eVS7eVa8eVe9eVi/eVnAeVrBeVvCeVzDeV3EeV7FeWDHeWHIeWLJeWPKeWTLeWXMeWbNeWjOeWnPeGrQeGvReGzSeG7SeG/TeHDUeHHVd3LWd3PXd3XXd3bYd3fZdnjadnnadnvbdnzcdn3cdX7ddX/ddYHedYLedYPfdYTfdIXgdIfgdIjhdInhdIridIvidI3ic47ic4/jc5Djc5Hjc5Pjc5Tkc5Xkc5bkc5fkdJjkdJrkdJvkdJzkdJ3ldZ7ldZ/ldaDldaHldqPldqTld6Xkd6bkeKfkeKjkeankearkeqvke6zke63kfK7kfa/kfrDkf7Hkf7LjgLPjgbTjgrXjg7bjhLfjhbjjhrnjh7rjiLvjibzjir3jjL7ijb/ijsDij8HikMLiksPik8TilMXilsXil8bimMfimsjim8ninMrinsvin8zioM3ios7io87ipc/iptDjqNHjqdLjq9PjrNTjrtTjr9XjsdbjstfktNjkttnkt9rkudrkutvlvNzlvt3lv97mwd/mwt/mxODmxuHnx+LnyePoy+TozOTozuXp0Obp0efq0+jq1enr1+nr2Ors2uvs3Ozt3e3t3+3u4e7v4+/v5PDw5vHx")),
  diff: O(I("CCNACSVCCiZECyhFDCpHDCxJDS1LDi9NDzFPEDJRETRTETZVEjdWEzlYFDtaFD1cFT5eFkBfF0JhGENjGUVkGkdmG0hnHUpoH0xpIU1qJE9rJlBsKFJtK1NuLVVvL1ZwMVhxNFlzNlt0OFx1Ol52PF93PmF4QWJ5Q2R6RWV7R2d9SWh+S2p/TWuAT22BUW6CU3CEVXGFWHOGWnSHXHaIXniKYHmLYnuMZHyNZn6OaH+QaoGRbIKSboSUcIaVcoeWdImXdoqZeIyae42bfY+df5GegZKfg5ShhZaih5ejiZmli5qmjZynj56pkp+qlKGslqOtmKWvmqawnKixnqqzoKu0o622pa+3p7G5qbK6q7S8rra9sLi/srrAtLvCtr3Eub/Fu8HHvcPIv8XKwsbMxMjNxsrPyMzRy87SzdDUz9LW0tTX1NbZ1tjb2drd29ze3d7g4ODi4uLj5OPl5uXn6Ofo6+nq7Orr7uzs8O3u8e7v8+/v9PDw9fHw9fHw9vHw9vHw9fHv9fDu9O/t8+7r8u3p8evo7+rl7ujj7Obh6uXf6OPc5+Ha5d/X493U4dvS39nP3dfN29XK2dPH19HF1c/C083A0su90Mm7zse4zMW1ysOzyMGwx7+uxb2rw7upwbmmv7ekvrWhvLOfurGdubCat66YtayVs6qTsqiQsKaOrqWMraOJq6GHqZ+FqJ2CppyApJp9o5h7oZZ5oJV2npN0nJFym49wmY5tmIxrlopplYlnk4dkkYVikIRgjoJejYBbi39Zin1XiHtVh3pThXhQg3ZOgnVMgHNKf3JIfXBGfG5Dem1BeWs/d2o9dmg7dGY5cmU3cWM1b2IzbmAwbF8ual0saFwrZ1opZVknY1gmYVYlX1UkXVQjW1IiWVEhV08gVU4gU00fUUseT0odTUgdS0ccSUUbR0QaRUMaQ0EZQkAYQD4XPj0WPDsWOjoVODkUNjcTNDYSMzQSMTMRLzEQLTAPKy4OKS0NJysMJioLJCgKIicJICUJHiQIHCIH")),
  diff_r: O(I("HCIHHiQIICUJIicJJCgKJioLJysMKS0NKy4OLTAPLzEQMTMRMzQSNDYSNjcTODkUOjoVPDsWPj0WQD4XQkAYQ0EZRUMaR0QaSUUbS0ccTUgdT0odUUseU00fVU4gV08gWVEhW1IiXVQjX1UkYVYlY1gmZVknZ1opaFwral0sbF8ubmAwb2IzcWM1cmU3dGY5dmg7d2o9eWs/em1BfG5DfXBGf3JIgHNKgnVMg3ZOhXhQh3pTiHtVin1Xi39ZjYBbjoJekIRgkYVik4dklYlnloppmIxrmY5tm49wnJFynpN0oJV2oZZ5o5h7pJp9ppyAqJ2CqZ+Fq6GHraOJrqWMsKaOsqiQs6qTtayVt66YubCaurGdvLOfvrWhv7ekwbmmw7upxb2rx7+uyMGwysOzzMW1zse40Mm70su9083A1c/C19HF2dPH29XK3dfN39nP4dvS493U5d/X5+Ha6OPc6uXf7Obh7ujj7+rl8evo8u3p8+7r9O/t9fDu9fHv9vHw9vHw9fHw9fHw9PDw8+/v8e7v8O3u7uzs7Orr6+nq6Ofo5uXn5OPl4uLj4ODi3d7g29ze2drd1tjb1NbZ0tTXz9LWzdDUy87SyMzRxsrPxMjNwsbMv8XKvcPIu8HHub/Ftr3EtLvCsrrAsLi/rra9q7S8qbK6p7G5pa+3o622oKu0nqqznKixmqawmKWvlqOtlKGskp+qj56pjZyni5qmiZmlh5ejhZaig5ShgZKff5GefY+de42beIyadoqZdImXcoeWcIaVboSUbIKSaoGRaH+QZn6OZHyNYnuMYHmLXniKXHaIWnSHWHOGVXGFU3CEUW6CT22BTWuAS2p/SWh+R2d9RWV7Q2R6QWJ5PmF4PF93Ol52OFx1Nlt0NFlzMVhxL1ZwLVVvK1NuKFJtJlBsJE9rIU1qH0xpHUpoG0hnGkdmGUVkGENjF0JhFkBfFT5eFD1cFDtaEzlYEjdWETZVETRTEDJRDzFPDi9NDS1LDCxJDCpHCyhFCiZECSVCCCNA")),
  gray: O(I("AAAAAAAAAAAAAAAAAQEBAQEBAgICAgICAwMDAwMDBAQEBQUFBQUFBgYGBwcHCAgICQkJCgoKCwsLDAwMDQ0NDw4OEA8PERAQEhERExISFBMTFRQUFhUVFxYWGBcXGRgYGhkZGxoaHBsbHRwcHR0dHh4eHx8fICAgISEhIiIiIyMjJCQkJSUkJiYlJyYmKCcnKSgoKikpKyoqKysrLCwsLS0tLi4uLy8uMDAvMTAwMjExMzIyNDMzNTQ0NTU1NjY2Nzc3ODg3OTk4Ojk5Ozo6PDs7PTw8Pj09Pj4+Pz8/QEBAQUFAQkJBQ0JCRENDRURERkVFR0ZGR0dHSEhISUlISkpJS0tKTEtLTUxMTk1NT05OUE9PUFBQUVFQUlJRU1NSVFRTVVRUVlVVV1ZWWFdXWVhYWllZWlpaW1taXFxbXV1cXl5dX15eYF9fYWBgYmFhY2JiZGNjZWRkZWVkZmZlZ2dmaGhnaWloamppa2tqbGtrbWxsbm1tb25ucG9vcXBwcnFxc3Jxc3NydHRzdXV0dnZ1d3d2eHh3eXl4enp5e3t6fHx7fX18fn19f35+gH9/gYCAgoGBg4KChIODhYSEhoWFh4aGiIeHiYiIiomJi4qKjIuLjYyMjo2Nj46OkI+PkZCQkpGRk5KSlJOTlZSUlpWVl5aWmJeXmZiYmpmZm5qanJubnZ2cnp6dn5+eoKCfoaGgoqKho6OipKSjpaWkpqalp6emqKinqqmoq6qprKuqraysrq2tr6+usLCvsbGwsrKxs7OytLSztrW0t7a1uLe2ubm4urq5u7u6vLy7vb28vr69wL++wcC/wsLBw8PCxMTDxcXExsbFyMfGycjHysrJy8vKzMzLzc3Mz87N0NDO0dHQ0tLR09PS1dTT1tbU19fW2NjX2dnY29rZ3Nzb3d3c3t7d4N/e4eHf4uLh4+Pi5eTj5ubk5+fm6Ojn6uro6+vq7Ozr7u3s7+/t8PDv8vHw8/Px9PTz9fX09/f1+Pj3+fn4+/v5/Pz7/v38///9")),
  gray_r: O(I("///9/v38/Pz7+/v5+fn4+Pj39/f19fX09PTz8/Px8vHw8PDv7+/t7u3s7Ozr6+vq6uro6Ojn5+fm5ubk5eTj4+Pi4uLh4eHf4N/e3t7d3d3c3Nzb29rZ2dnY2NjX19fW1tbU1dTT09PS0tLR0dHQ0NDOz87Nzc3MzMzLy8vKysrJycjHyMfGxsbFxcXExMTDw8PCwsLBwcC/wL++vr69vb28vLy7u7u6urq5ubm4uLe2t7a1trW0tLSzs7OysrKxsbGwsLCvr6+urq2traysrKuqq6qpqqmoqKinp6empqalpaWkpKSjo6OioqKhoaGgoKCfn5+enp6dnZ2cnJubm5qampmZmZiYmJeXl5aWlpWVlZSUlJOTk5KSkpGRkZCQkI+Pj46Ojo2NjYyMjIuLi4qKiomJiYiIiIeHh4aGhoWFhYSEhIODg4KCgoGBgYCAgH9/f35+fn19fX18fHx7e3t6enp5eXl4eHh3d3d2dnZ1dXV0dHRzc3Nyc3JxcnFxcXBwcG9vb25ubm1tbWxsbGtra2tqamppaWloaGhnZ2dmZmZlZWVkZWRkZGNjY2JiYmFhYWBgYF9fX15eXl5dXV1cXFxbW1taWlpaWllZWVhYWFdXV1ZWVlVVVVRUVFRTU1NSUlJRUVFQUFBQUE9PT05OTk1NTUxMTEtLS0tKSkpJSUlISEhIR0dHR0ZGRkVFRURERENDQ0JCQkJBQUFAQEBAPz8/Pj4+Pj09PTw8PDs7Ozo6Ojk5OTk4ODg3Nzc3NjY2NTU1NTQ0NDMzMzIyMjExMTAwMDAvLy8uLi4uLS0tLCwsKysrKyoqKikpKSgoKCcnJyYmJiYlJSUkJCQkIyMjIiIiISEhICAgHx8fHh4eHR0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODQ0NDAwMCwsLCgoKCQkJCAgIBwcHBgYGBQUFBQUFBAQEAwMDAwMDAgICAgICAQEBAQEBAAAAAAAAAAAAAAAA")),
  haline: O(I("KhhsKhluKhlxKxlzKxl1LBp4LBp6LRp9LRp/LRuCLhuELhuHLhyJLhyMLhyOLh2RLh2TLh6VLh6YLh+aLSCcLSGdLCKfKySgKiWhKSeiKCmjJiujJS2jJC6jIjCjITKiIDSiHjWhHTehHDmgGzqgGTyfGD2eFz+eFkCdFUGcFEOcE0SbEkWbEUeaEEiZD0mZD0qYDkyXDU2XDU6WDU+WDFCVDFGVDFKUDFOUDFSTDVWTDVaSDVeSDliRDlmRD1qRD1uQEFyQEV2PEV6PEl+PE2COFGGOFGKOFWOOFmONF2SNGGWNGGaMGWeMGmiMG2mMHGqMHWuLHWuLHmyLH22LIG6LIW+LInCKInGKI3GKJHKKJXOKJnSKJnWKJ3aKKHaJKXeJKXiJKnmJK3qJK3uJLHyJLXyJLX2JLn6JL3+JL4CJMIGJMYKJMYKIMoOIM4SIM4WINIaINIeINYiINYmINomIN4qIN4uIOIyIOI2IOY6IOY+IOpCHOpCHO5GHO5KHPJOHPJSHPZWHPZaHPpeHPpiGP5mGP5mGQJqGQZuGQZyFQp2FQp6FQ5+FQ6CERKGERKKERaOERqSDRqSDR6WDSKaCSKeCSaiCSqmBSqqBS6uBTKyATK2ATa5/Tq5/T69+ULB+UbF9UbJ9UrN8U7R8VLV7VbZ7Vrd6V7h5WLh5Wrl4W7p3XLt3Xbx2Xr11X751Yb90Yr9zY8ByZcFyZsJxaMNwacRva8RubMVubsZtcMdscchrc8hqdclpd8poeMtoestnfMxmfs1lgM5kgs5jhM9ihtBiidBhi9FgjdJfj9JfktNelNNdl9RdmdRdm9VcntZcoNZco9dcpddcqNhcqthcrdhcr9ldsdldtNpettpfuNtgu9thvdxiv9xjwd1kxN1lxt5myN5nyt9pzN9qzuBs0OBt0uFv1OFw1uJy2OJz2uN13ON33uR54OV64eV84+Z+5eaA5+eB6eeD6+iF7OmH7umJ8OqK8uqM8+uO9eyQ9+yS+O2U+u6W/O6Y/e+a")),
  haline_r: O(I("/e+a/O6Y+u6W+O2U9+yS9eyQ8+uO8uqM8OqK7umJ7OmH6+iF6eeD5+eB5eaA4+Z+4eV84OV63uR53ON32uN12OJz1uJy1OFw0uFv0OBtzuBszN9qyt9pyN5nxt5mxN1lwd1kv9xjvdxiu9thuNtgttpftNpesdldr9ldrdhcqthcqNhcpddco9dcoNZcntZcm9VcmdRdl9RdlNNdktNej9JfjdJfi9FgidBhhtBihM9igs5jgM5kfs1lfMxmestneMtod8podclpc8hqcchrcMdsbsZtbMVua8RuacRvaMNwZsJxZcFyY8ByYr9zYb90X751Xr11Xbx2XLt3W7p3Wrl4WLh5V7h5Vrd6VbZ7VLV7U7R8UrN8UbJ9UbF9ULB+T69+Tq5/Ta5/TK2ATKyAS6uBSqqBSqmBSaiCSKeCSKaCR6WDRqSDRqSDRaOERKKERKGEQ6CEQ5+FQp6FQp2FQZyFQZuGQJqGP5mGP5mGPpiGPpeHPZaHPZWHPJSHPJOHO5KHO5GHOpCHOpCHOY+IOY6IOI2IOIyIN4uIN4qINomINYmINYiINIeINIaIM4WIM4SIMoOIMYKIMYKJMIGJL4CJL3+JLn6JLX2JLXyJLHyJK3uJK3qJKnmJKXiJKXeJKHaJJ3aKJnWKJnSKJXOKJHKKI3GKInGKInCKIW+LIG6LH22LHmyLHWuLHWuLHGqMG2mMGmiMGWeMGGaMGGWNF2SNFmONFWOOFGKOFGGOE2COEl+PEV6PEV2PEFyQD1uQD1qRDlmRDliRDVeSDVaSDVWTDFSTDFOUDFKUDFGVDFCVDU+WDU6WDU2XDkyXD0qYD0mZEEiZEUeaEkWbE0SbFEOcFUGcFkCdFz+eGD2eGTyfGzqgHDmgHTehHjWhIDSiITKiIjCjJC6jJS2jJiujKCmjKSeiKiWhKySgLCKfLSGdLSCcLh+aLh6YLh6VLh2TLh2RLhyOLhyMLhyJLhuHLhuELRuCLRp/LRp9LBp6LBp4Kxl1KxlzKhlxKhluKhhs")),
  ice: O(I("BAYTBQYUBQcVBggXBwkYCAoaCQsbCgwdCw0eDA0fDQ4hDg8iDxAkEBElERInEhMoExMqFBQrFRUsFhYuFxcvFxgxGBgyGRk0Gho1Gxs3HBw4HRw6Hh07Hx49Hx8+IB9AISBBIiFDIyJEJCJGJSNHJSRJJiVKJyVMKCZOKSdPKShRKihSKylULCpVLCtXLStZLixaLy1cLy5eMC9fMS9hMTBiMjFkMzJmMzJnNDNpNTRrNTVsNjVuNjZwNzdxODhzODl1OTl2OTp4Ojt6Ojx7Oj19Oz5/Oz6APD+CPECEPEGFPUKHPUOJPUSKPkWMPkaNPkePPkiQPkmSPkmTP0qVP0uWP0yXP06ZP0+aP1CbP1GdP1KeP1OfP1SgP1WhP1aiP1ejP1ikP1mlPlqmPlynPl2oPl6pPl+qPmCrPmGrPmKsPmOtPmWtPmauPmevPmivPmmwPmqwP2uxP2yyP26yP2+zP3CzP3G0QHK0QHO0QHS1QHW1QXa2QXi2Qnm3Qnq3Qnu3Q3y4Q324RH65RH+5RYC5RYG6RoK6RoS7R4W7R4a7SIe8SYi8SYm8Soq9S4u9S4y9TI2+TY6+To+/TpC/T5G/UJLAUZTAUZXAUpbBU5fBVJjCVZnCVZrCVpvDV5zDWJ3DWZ7EWp/EW6DFXKHFXaLFXqPGX6TGX6bHYKfHYajHYqnIY6rIZKvJZazJZ63JaK7Kaa/KarDLa7HLbLLLbbPMbrTMb7XNcbbNcrjOc7nOdLrOdbvPd7zPeL3Qeb7Qe7/QfMDRfcHRf8LSgMPSgsTTg8XThcbThsfUiMjUicnVi8rVjMvWjszWkM3Xks7Xk8/YldDYl9HZmdLZmtPanNTantXboNbcotbcpNfdptjeqNneqdrfq9vgrdzgr93hsd7is9/jteDjt+HkueLluuPmvOTnvuXnwObowubpxOfqxujryOnsyerty+vuzezvz+3v0e7w0+/x1fDy1vHz2PL02vP13PT23vX34Pb44ff54/n65fr75/v76Pz86v39")),
  ice_r: O(I("6v396Pz85/v75fr74/n64ff54Pb43vX33PT22vP12PL01vHz1fDy0+/x0e7wz+3vzezvy+vuyertyOnsxujrxOfqwubpwObovuXnvOTnuuPmueLlt+HkteDjs9/jsd7ir93hrdzgq9vgqdrfqNneptjepNfdotbcoNbcntXbnNTamtPamdLZl9HZldDYk8/Yks7XkM3XjszWjMvWi8rVicnViMjUhsfUhcbTg8XTgsTTgMPSf8LSfcHRfMDRe7/Qeb7QeL3Qd7zPdbvPdLrOc7nOcrjOcbbNb7XNbrTMbbPMbLLLa7HLarDLaa/KaK7KZ63JZazJZKvJY6rIYqnIYajHYKfHX6bHX6TGXqPGXaLFXKHFW6DFWp/EWZ7EWJ3DV5zDVpvDVZrCVZnCVJjCU5fBUpbBUZXAUZTAUJLAT5G/TpC/To+/TY6+TI2+S4y9S4u9Soq9SYm8SYi8SIe8R4a7R4W7RoS7RoK6RYG6RYC5RH+5RH65Q324Q3y4Qnu3Qnq3Qnm3QXi2QXa2QHW1QHS1QHO0QHK0P3G0P3CzP2+zP26yP2yyP2uxPmqwPmmwPmivPmevPmauPmWtPmOtPmKsPmGrPmCrPl+qPl6pPl2oPlynPlqmP1mlP1ikP1ejP1aiP1WhP1SgP1OfP1KeP1GdP1CbP0+aP06ZP0yXP0uWP0qVPkmTPkmSPkiQPkePPkaNPkWMPUSKPUOJPUKHPEGFPECEPD+COz6AOz5/Oj19Ojx7Ojt6OTp4OTl2ODl1ODhzNzdxNjZwNjVuNTVsNTRrNDNpMzJnMzJmMjFkMTBiMS9hMC9fLy5eLy1cLixaLStZLCtXLCpVKylUKihSKShRKSdPKCZOJyVMJiVKJSRJJSNHJCJGIyJEIiFDISBBIB9AHx8+Hx49Hh07HRw6HBw4Gxs3Gho1GRk0GBgyFxgxFxcvFhYuFRUsFBQrExMqEhMoERInEBElDxAkDg8iDQ4hDA0fCw0eCgwdCQsbCAoaBwkYBggXBQcVBQYUBAYT")),
  matter: O(I("/u2w/eyv/eqt/ems/eir/eap/eWo/eOn/eKl/OGk/N+j/N6h/Nyg/Nuf/Nqd/Nic+9eb+9Wa+9SY+9OX+9GW+9CU+8+T+s2S+syR+sqQ+smO+siN+saM+sWL+cOK+cKI+cGH+b+G+b6F+b2E+LuD+LqC+LiA+Ld/+LZ+97R997N897J797B696959q549qx39qt29ql19ah09adz9aVy9aRx9aNw9KFv9KBu9J9t9J1s85xr85pq85lp8pho8pZo8pVn8pRm8ZJl8ZFk8Y9j8I5j8I1i8Ith74pg74lg74df7oZe7oVe7oNd7YJc7YFc7X9b7H5a7Hxa7HtZ63pZ63hY6ndY6nZX6XRX6XNW6XJW6HBW6G9V525V52xV5mtU5mpU5WhU5WdU5GZT42RT42NT4mJT4mBT4V9T4F5T4F1T31tT31pT3llT3VhT3FZT3FVT21RT2lNT2VFT2VBT2E9U105U1k1U1UxU1UtU1EpV00hV0kdV0UZW0EVWz0RWzkNWzUJXzEFXy0BXyj9YyT5YyD1Yxz1ZxjxZxTtZxDpawzlawjhawTdbwDZbvzZbvjVcvTRcuzNcujJduTJduDFdtzBeti9etS9esy5fsi1fsS1fsCxfrytgritgrCpgqylgqilhqShhpyhhpidhpSZipCZioyVioSVioCRinyRiniNjnCNjmyJjmiJjmSJjlyFjliFjlSBjkyBjkh9jkR9jkB9jjh5jjR5jjB5jih1jiR1jiB1jhh1jhRxjhBxjghxjgRxjgBtifhtifRtifBtiehtieRpheBphdhphdRphdBpgchpgcRlgcBlfbhlfbRleaxleahleaRldZxldZhhcZRhcYxhbYhhbYRhaXxhaXhhZXRdYWxdYWhdXWRdXVxdWVhdVVRdVUxZUUhZTURZTTxZSThZRTRVRSxVQShVPSRVORxVORhRNRRRMRBRLQhRLQRNKQBNJPhNIPRNHPBJHOxJGORJFOBFENxFDNhFCNBFBMxBBMhBAMA8/Lw8+")),
  matter_r: O(I("Lw8+MA8/MhBAMxBBNBFBNhFCNxFDOBFEORJFOxJGPBJHPRNHPhNIQBNJQRNKQhRLRBRLRRRMRhRNRxVOSRVOShVPSxVQTRVRThZRTxZSURZTUhZTUxZUVRdVVhdVVxdWWRdXWhdXWxdYXRdYXhhZXxhaYRhaYhhbYxhbZRhcZhhcZxldaRldahleaxlebRlebhlfcBlfcRlgchpgdBpgdRphdhpheBpheRphehtifBtifRtifhtigBtigRxjghxjhBxjhRxjhh1jiB1jiR1jih1jjB5jjR5jjh5jkB9jkR9jkh9jkyBjlSBjliFjlyFjmSJjmiJjmyJjnCNjniNjnyRioCRioSVioyVipCZipSZipidhpyhhqShhqilhqylgrCpgritgrytgsCxfsS1fsi1fsy5ftS9eti9etzBeuDFduTJdujJduzNcvTRcvjVcvzZbwDZbwTdbwjhawzlaxDpaxTtZxjxZxz1ZyD1YyT5Yyj9Yy0BXzEFXzUJXzkNWz0RW0EVW0UZW0kdV00hV1EpV1UtU1UxU1k1U105U2E9U2VBT2VFT2lNT21RT3FVT3FZT3VhT3llT31pT31tT4F1T4F5T4V9T4mBT4mJT42NT42RT5GZT5WdU5WhU5mpU5mtU52xV525V6G9V6HBW6XJW6XNW6XRX6nZX6ndY63hY63pZ7HtZ7Hxa7H5a7X9b7YFc7YJc7oNd7oVe7oZe74df74lg74pg8Ith8I1i8I5j8Y9j8ZFk8ZJl8pRm8pVn8pZo8pho85lp85pq85xr9J1s9J9t9KBu9KFv9aNw9aRx9aVy9adz9ah09ql19qt29qx39q54969597B697J797N897R9+LZ++Ld/+LiA+LqC+LuD+b2E+b6F+b+G+cGH+cKI+cOK+sWL+saM+siN+smO+sqQ+syR+s2S+8+T+9CU+9GW+9OX+9SY+9Wa+9eb/Nic/Nqd/Nuf/Nyg/N6h/N+j/OGk/eKl/eOn/eWo/eap/eir/ems/eqt/eyv/u2w")),
  oxy: O(I("QAUFQQUFQwYGRAYGRwYHSAYHSQYHSwYITQcITwcJUAcJUQcJVAcKVQcLVwcLWAcLWwcMXAcMXQcMXwcNYgcNYwcOZAcOZgcOaAcOagYPawYPbQYPbwYPcQYPcgYPcwUPdgUPeAUPeQUPegUPfQUOfgUOfwYNgQYNgwgMhAkMhQoLhgwLiA4KiRAKihEJixMJjRUIjhcIjxgIUE9PUFBQUVFQUlFRU1NTVFRTVVRUVlVVV1dWWFdXWVhYWVlYW1paXFtbXFxbXV1cX15eX19eYGBfYWBgYmJhY2NiZGNjZWRkZmZlZ2ZmaGdnaGhnamlpa2pqa2tqbGxrbm1tb25ub29ucHBvcnFxcnJxc3NydHNzdnV0dnZ1d3d2eHd3eXl4enp5e3t6fHt7fX18fn59f39+gYB/gYGAgoKBg4OChYSDhYWEhoaFh4eGiYiHiYmIioqJi4uKjYyMjY2Mjo6Nj4+OkZCQkpGQkpKRk5OSlZWUlpWVl5aVl5eWmZmYmpqZm5qanJuanZ2cnp6dn5+eoKCfoqGgo6Kho6OipKSjpqalp6amqKenqainqqqpq6uqrKyrra2sr66usK+usbCvsbGws7OytLSztbW0t7e2uLe3ubi3urm4u7u6vLy7vb28vr69wMC/wcHAwsLBw8PCxcXDxsXEx8bFyMfGysnIy8rJzMvKzMzLzs7Nz8/O0NDP0dHQ09PS1NTT1dXU1tbV2NjX2dnY2trZ29va3d3c3t7d39/e4ODf4uLh4+Pi5OTj5uXk6Ofm6ejn6uno6+vp7e3r7u7s7+/u8PDv8vLx8/Py9PTz+P5p9v1n9fxk9Pxi8fpd8Pla7/hX7vdU7PVO6/NL6/JI6vFF6u5A6u0+6us96uo76uc46eY36eQ26eM06eAy6N8x6N0w6Nww6Nku59gt59cs59Ur5tMq5tEp5tAo5c8o5cwm5csm5Mkl5Mgl48Yj48Qj48Mi4sIh4r8g4b4g4b0f4Lsf4Lke37gd37Yd37Uc3rMb3bEa3bAa3a8Z")),
  oxy_r: O(I("3a8Z3bAa3bEa3rMb37Uc37Yd37gd4Lke4Lsf4b0f4b4g4r8g4sIh48Mi48Qj48Yj5Mgl5Mkl5csm5cwm5c8o5tAo5tEp5tMq59Ur59cs59gt6Nku6Nww6N0w6N8x6eAy6eM06eQ26eY36uc46uo76us96u0+6u5A6vFF6/JI6/NL7PVO7vdU7/hX8Pla8fpd9Pxi9fxk9v1n+P5p9PTz8/Py8vLx8PDv7+/u7u7s7e3r6+vp6uno6ejn6Ofm5uXk5OTj4+Pi4uLh4ODf39/e3t7d3d3c29va2trZ2dnY2NjX1tbV1dXU1NTT09PS0dHQ0NDPz8/Ozs7NzMzLzMvKy8rJysnIyMfGx8bFxsXExcXDw8PCwsLBwcHAwMC/vr69vb28vLy7u7u6urm4ubi3uLe3t7e2tbW0tLSzs7OysbGwsbCvsK+ur66ura2srKyrq6uqqqqpqainqKenp6ampqalpKSjo6Oio6KhoqGgoKCfn5+enp6dnZ2cnJuam5qampqZmZmYl5eWl5aVlpWVlZWUk5OSkpKRkpGQkZCQj4+Ojo6NjY2MjYyMi4uKioqJiYmIiYiHh4eGhoaFhYWEhYSDg4OCgoKBgYGAgYB/f39+fn59fX18fHt7e3t6enp5eXl4eHd3d3d2dnZ1dnV0dHNzc3NycnJxcnFxcHBvb29ub25ubm1tbGxra2tqa2pqamlpaGhnaGdnZ2ZmZmZlZWRkZGNjY2NiYmJhYWBgYGBfX19eX15eXV1cXFxbXFtbW1paWVlYWVhYWFdXV1dWVlVVVVRUVFRTU1NTUlFRUVFQUFBQUE9PjxgIjhcIjRUIixMJihEJiRAKiA4KhgwLhQoLhAkMgwgMgQYNfwYNfgUOfQUOegUPeQUPeAUPdgUPcwUPcgYPcQYPbwYPbQYPawYPagYPaAcOZgcOZAcOYwcOYgcNXwcNXQcMXAcMWwcMWAcLVwcLVQcLVAcKUQcJUAcJTwcJTQcISwYISQYHSAYHRwYHRAYGQwYGQQUFQAUF")),
  phase: O(I("qHgNqXcPq3YRrHUTrnQUr3MWsXIYsnEZs3AbtW8dtm4et20guWwiumsju2olvWkmvmgov2cqwGYrwWUtwmQuxGIwxWEyxmAzx181yF43yV04ylw6y1o8zFk+zVg/zldBz1ZD0FRF0FNH0VJJ0lFL009N1E5P1U1R1UtT1kpV10lX2Eda2EZc2UVe2UNh2kJj20Bm2z9o3D1r3Dxt3Tpw3Tlz3Th23jZ43jV73jN+3jKB3zGE3y+H3y6K3y2N3yuQ3yqT3imX3iia3iid3ieg3Saj3Sam3CWp3CWt2yWw2iWz2ia22Sa52Ce81ye+1ijB1SnE1CrH0yvJ0i3M0S7O0C/QzzHTzTLVzDTXyzXZyTfbyDndxjrfxTzhwz7iwj/kwEHlvkPnvUXou0bpuUjruErstkvttE3usk/vsFDvrlLwrFTxqlXxqVfyp1nzpFrzolzzoF30nl/0nGD0mmL0mGP0lWX0k2b0kWj0j2n0jGvzimzzh23zhW/ygnDxgHHxfXPwe3TveHXvdnfuc3jtcHnsbnrra3vpaHzoZn7nY3/mYIDkXYHjWoLhWIPfVYTeUoXcT4baTYfYSofXR4jVRYnTQorRQIrPPYvNO4zLOIzJNo3HNI7EMo7CMI/ALo++LJC8KpC6KJG4J5G2JZG0JJKyI5KwIZKuIJOsH5OqHpOoHZSmHJSkG5SiGpSgGZWeGZWcGJWaF5WYFpaWFZaUFJaSFJaQE5eOEpeMEZeKEJeID5eGDpiEDZiCDZiADJh+DJh8C5l5C5l3C5l1DJlzDZlwDpluD5prEZppE5pmFZpjF5phGZpeHJpbH5pYIZpVJJpSJ5pPK5pMLppJMZlGNZlDOJlAPJk8QJg5Q5g2R5cyS5cvT5YsU5YpVpUmWpQjXpQgYZMeZZIbaJEZa5AXb5AWco8UdI4Td40SeowRfYsQf4sPgooPhIkOhogOiIcOi4YNjYUNj4QNkYMNk4MNlYINl4ENmYANm38NnX4Nn30NoXwNonsNpHoNpnkNqHgN")),
  phase_r: O(I("qHgNpnkNpHoNonsNoXwNn30NnX4Nm38NmYANl4ENlYINk4MNkYMNj4QNjYUNi4YNiIcOhogOhIkOgooPf4sPfYsQeowRd40SdI4Tco8Ub5AWa5AXaJEZZZIbYZMeXpQgWpQjVpUmU5YpT5YsS5cvR5cyQ5g2QJg5PJk8OJlANZlDMZlGLppJK5pMJ5pPJJpSIZpVH5pYHJpbGZpeF5phFZpjE5pmEZppD5prDpluDZlwDJlzC5l1C5l3C5l5DJh8DJh+DZiADZiCDpiED5eGEJeIEZeKEpeME5eOFJaQFJaSFZaUFpaWF5WYGJWaGZWcGZWeGpSgG5SiHJSkHZSmHpOoH5OqIJOsIZKuI5KwJJKyJZG0J5G2KJG4KpC6LJC8Lo++MI/AMo7CNI7ENo3HOIzJO4zLPYvNQIrPQorRRYnTR4jVSofXTYfYT4baUoXcVYTeWIPfWoLhXYHjYIDkY3/mZn7naHzoa3vpbnrrcHnsc3jtdnfueHXve3TvfXPwgHHxgnDxhW/yh23zimzzjGvzj2n0kWj0k2b0lWX0mGP0mmL0nGD0nl/0oF30olzzpFrzp1nzqVfyqlXxrFTxrlLwsFDvsk/vtE3utkvtuErsuUjru0bpvUXovkPnwEHlwj/kwz7ixTzhxjrfyDndyTfbyzXZzDTXzTLVzzHT0C/Q0S7O0i3M0yvJ1CrH1SnE1ijB1ye+2Ce82Sa52ia22iWz2yWw3CWt3CWp3Sam3Saj3ieg3iid3iia3imX3yqT3yuQ3y2N3y6K3y+H3zGE3jKB3jN+3jV73jZ43Th23Tlz3Tpw3Dxt3D1r2z9o20Bm2kJj2UNh2UVe2EZc2Eda10lX1kpV1UtT1U1R1E5P009N0lFL0VJJ0FNH0FRFz1ZDzldBzVg/zFk+y1o8ylw6yV04yF43x181xmAzxWEyxGIwwmQuwWUtwGYrv2cqvmgovWkmu2olumsjuWwit20gtm4etW8ds3AbsnEZsXIYr3MWrnQUrHUTq3YRqXcPqHgN")),
  rain: O(I("7u3z7uzx7evw7Oru6+ns6+jr6ufp6ebo6OXm6OTl5+Pj5uLi5eHg5N/f5N7d493c49za4tvY4trW4dnU4NjT4NfR39bP39XN3tTL3tPJ3dHH3dDF3M/D3M7B282/28y+28u82sq62sm42ci22Me02May18Ww18Su1sOs1cKq1cGo1MCm07+k0r+i0b6g0L2ez7yczbybzLuZy7qYybqWyLmVxrmUxLiSw7eRwbeQwLaPvraOvLWNurWNubSMt7OLtbOKtLKJsrKJsLGIrrGHrbCHq7CGqa+FqK6Fpq6EpK2Eoq2DoayCn6yCnauBnKqBmqqAmKmAlql/lah+k6h+kad9kKd9jqZ8jKV8iqV7iaR7h6R6haN6g6N5gqJ4gKF4fqF3fKB3eqB2eZ92d591dZ51c511cZ10b5x0bZxza5tzaZtyZ5pyZZpyZJlxYZhxX5hxXZdwW5dwWZZwV5VvVZVvU5RvUZRvT5NuTJNuSpJuSJFuRpFuQ5BuQY9uP49uPY5uOo1tOI1tNoxtNIttMYtuL4puLYluK4luKYhuJoduJIZuIoZuIIVuHoRuHINuG4JuGYFuF4FuFYBuFH9uEn5uEX1uD3xuDnxuDHtuC3puCnluCXhuCHduB3ZuBnVuBnRuBXRuBXNuBHJuBHFuBHBtA29tA25tA21tA2xtBGttBGttBGpsBGlsBWhsBWdsBmZsB2VrB2RrCGNrCWJrCmFqC2BqDF9qDV9pDl5pD11pEFxoEVtoElpnE1lnFFhnFVdmFlZmFlVlF1RlGFNkGVJkGlFjGlBjG09iHE5hHE1hHUxgHktfHkpfH0leH0hdIEhdIUdcIUZbIUVaIkRaIkNZI0JYI0FXI0BWJD9WJD5VJD1UJDxTJDtSJTpRJTlRJThQJTdPJTdOJTZNJTVMJTRMJTNLJTJKJTFJJTBIJS9IJS5HJS1GJSxFJStFJSpEJClDJChCJCdCJCdBJCZAJCU/IyQ/IyM+IyI9IyE9IyA8Ih87Ih46Ih06Ihw5Ihs4")),
  rain_r: O(I("Ihs4Ihw5Ih06Ih46Ih87IyA8IyE9IyI9IyM+IyQ/JCU/JCZAJCdBJCdCJChCJClDJSpEJStFJSxFJS1GJS5HJS9IJTBIJTFJJTJKJTNLJTRMJTVMJTZNJTdOJTdPJThQJTlRJTpRJDtSJDxTJD1UJD5VJD9WI0BWI0FXI0JYIkNZIkRaIUVaIUZbIUdcIEhdH0hdH0leHkpfHktfHUxgHE1hHE5hG09iGlBjGlFjGVJkGFNkF1RlFlVlFlZmFVdmFFhnE1lnElpnEVtoEFxoD11pDl5pDV9pDF9qC2BqCmFqCWJrCGNrB2RrB2VrBmZsBWdsBWhsBGlsBGpsBGttBGttA2xtA21tA25tA29tBHBtBHFuBHJuBXNuBXRuBnRuBnVuB3ZuCHduCXhuCnluC3puDHtuDnxuD3xuEX1uEn5uFH9uFYBuF4FuGYFuG4JuHINuHoRuIIVuIoZuJIZuJoduKYhuK4luLYluL4puMYtuNIttNoxtOI1tOo1tPY5uP49uQY9uQ5BuRpFuSJFuSpJuTJNuT5NuUZRvU5RvVZVvV5VvWZZwW5dwXZdwX5hxYZhxZJlxZZpyZ5pyaZtya5tzbZxzb5x0cZ10c511dZ51d591eZ92eqB2fKB3fqF3gKF4gqJ4g6N5haN6h6R6iaR7iqV7jKV8jqZ8kKd9kad9k6h+lah+lql/mKmAmqqAnKqBnauBn6yCoayCoq2DpK2Epq6EqK6Fqa+Fq7CGrbCHrrGHsLGIsrKJtLKJtbOKt7OLubSMurWNvLWNvraOwLaPwbeQw7eRxLiSxrmUyLmVybqWy7qYzLuZzbybz7yc0L2e0b6g0r+i07+k1MCm1cGo1cKq1sOs18Su18Ww2May2Me02ci22sm42sq628u828y+282/3M7B3M/D3dDF3dHH3tPJ3tTL39XN39bP4NfR4NjT4dnU4trW4tvY49za493c5N7d5N/f5eHg5uLi5+Pj6OTl6OXm6ebo6ufp6+jr6+ns7Oru7evw7uzx7u3z")),
  solar: O(I("MxQYNRQYNhUZNxUZOBUaOhYaOxYbPBcbPRccPhgcQBgdQRgdQhkdQxkeRRoeRhofRxofSBsfShsgSxsgTBwgTRwhTxwhUB0hUR0iUh4iVB4iVR4iVh8jVx8jWR8jWiAjWyAjXCAkXiEkXyEkYCEkYSIkYyIkZCIkZSMkZiMlaCMlaSQlaiQlayQlbSUlbiUlbyUlcCYlciYlcyckdCckdSckdygkeCgkeSkkeikkeyokfCojfisjfysjgCwjgSwigi0igy0ihC4ihS4hhy8hiDAhiTAhijEgizEgjDIgjTMfjjQfjzQfkDUekTYekjYekzcdkzgdlDkdlTodljoclzscmDwcmT0bmj4bmj8bm0AanEAanUEankIan0MZn0QZoEUZoUYZokcYo0gYo0kYpEoYpUoXpksXpkwXp00XqE4WqE8WqVAWqlEWq1IWq1MVrFQVrVUVrVYVrlcVr1gUr1kUsFoUsVsUsVwUsl0Usl4Us18UtGATtGETtWITtmMTtmQTt2UTt2YTuGgTuGkTuWoTumsTumwTu20Tu24TvG8TvHATvXETvnITvnMTv3QTv3UTwHYTwHcUwXkUwXoUwnsUwnwUw30Uw34VxH8VxIAVxYEVxYIVxoQWxoUWx4YWx4cWx4gXyIkXyIoXyYsYyYwYyo4Yyo8Zy5AZy5EZy5IazJMazJQazZYbzZcbzpgczpkczpocz5sdz5wd0J4e0J8e0KAf0aEf0aIg0aQg0qUg0qYh06ch06gi06ki1Ksj1Kwk1K0k1a4l1a8l1bEm1rIm1rMn1rQn17Uo17co17gp17kq2Loq2Lwr2L0r2b4s2b8s2cEt2cIu2sMu2sQv2sYv2scw28gx28kx28sy28wy3M0z3M403NA03NE13dI23dQ23dU33dY33dc43tk53to53ts63t073t473t883+E93+I93+M+3+U/3+Y/3+dA3+lB4OpB4OtC4O1D4O5D4PBE4PFF4PJF4PRG4PVH4PZH4PhI4PlJ4PtJ4fxK4f1L")),
  solar_r: O(I("4f1L4fxK4PtJ4PlJ4PhI4PZH4PVH4PRG4PJF4PFF4PBE4O5D4O1D4OtC4OpB3+lB3+dA3+Y/3+U/3+M+3+I93+E93t883t473t073ts63to53tk53dc43dY33dU33dQ23dI23NE13NA03M403M0z28wy28sy28kx28gx2scw2sYv2sQv2sMu2cIu2cEt2b8s2b4s2L0r2Lwr2Loq17kq17gp17co17Uo1rQn1rMn1rIm1bEm1a8l1a4l1K0k1Kwk1Ksj06ki06gi06ch0qYh0qUg0aQg0aIg0aEf0KAf0J8e0J4ez5wdz5sdzpoczpkczpgczZcbzZYbzJQazJMay5Iay5EZy5AZyo8Zyo4YyYwYyYsYyIoXyIkXx4gXx4cWx4YWxoUWxoQWxYIVxYEVxIAVxH8Vw34Vw30UwnwUwnsUwXoUwXkUwHcUwHYTv3UTv3QTvnMTvnITvXETvHATvG8Tu24Tu20TumwTumsTuWoTuGkTuGgTt2YTt2UTtmQTtmMTtWITtGETtGATs18Usl4Usl0UsVwUsVsUsFoUr1kUr1gUrlcVrVYVrVUVrFQVq1MVq1IWqlEWqVAWqE8WqE4Wp00XpkwXpksXpUoXpEoYo0kYo0gYokcYoUYZoEUZn0QZn0MZnkIanUEanEAam0Aamj8bmj4bmT0bmDwclzscljoclTodlDkdkzgdkzcdkjYekTYekDUejzQfjjQfjTMfjDIgizEgijEgiTAhiDAhhy8hhS4hhC4igy0igi0igSwigCwjfysjfisjfCojeyokeikkeSkkeCgkdygkdSckdCckcyckciYlcCYlbyUlbiUlbSUlayQlaiQlaSQlaCMlZiMlZSMkZCIkYyIkYSIkYCEkXyEkXiEkXCAkWyAjWiAjWR8jVx8jVh8jVR4iVB4iUh4iUR0iUB0hTxwhTRwhTBwgSxsgShsgSBsfRxofRhofRRoeQxkeQhkdQRgdQBgdPhgcPRccPBcbOxYbOhYaOBUaNxUZNhUZNRQYMxQY")),
  speed: O(I("//3N/vzL/vrJ/fnH/PjF/PfC+/bA+vS++fO8+fK6+PG49/C29+609u2x9uyv9eut9Oqr8+mp8+en8ual8eWi8eSg8OOe7+Kc7+Ga7t+Y7d6W7d2T7NyR69uP6tqN6tmL6diJ6NeG59aE59WC5tSA5dN+5NJ749B548934s514c1z4M1x38xu3sts3cpq3Mlo28hm2sdk2cZh2MVf18Rd1sNb1cJZ1MFX08FV0sBT0b9R0L5Pzr1Mzb1KzLxIy7tGybpFyLlDx7lBxbg/xLc9w7c7wbY5wLU3vrQ2vbQ0u7MyurIwuLIvt7EttbArtLAqsq8osa4nr64lra0jrK0iqqwgqasfp6sepaocpKkboqkZoKgYn6gXnacVm6YUmqYTmKUSlqUQlaQPk6MOkaMNj6IMjqILjKEKiqAJiKAIh58IhZ8Hg54HgZ0GgJ0GfpwGfJwGepsGeZoGd5oGdZkGc5kGcZgGcJcHbpcHbJYHapUIaJUJZpQJZZQKY5MLYZILX5IMXZENXJAOWpAPWI8PVo4QVI4RUo0SUYwST4wTTYsUS4oVSYoWSIkWRogXRIgYQocZQIYZP4UaPYUbO4QcOYMcOIMdNoIeNIEeMoAfMX8gL38gLX4hLH0hKnwiKHwjJ3sjJXokJHkkInglIXglH3cmHnYmHHUnG3QnGnMnGHMoF3IoFnEpFXApE28pEm4qEW0qEGwqD2wrD2srDmorDWkrDWgrDGcsDGYsC2UsC2QsC2MsC2MsC2ItC2EtC2AtC18tC14tDF0tDFwtDFstDVotDVktDlgtDlctD1YsD1UsEFQsEFQsEFMsEVIsEVEsElArEk8rE04rE00rFEwqFEsqFEoqFUkqFUgpFkcpFkYpFkUoF0QoF0MnF0InF0EnGEAmGD8mGD8lGD4lGT0kGTwkGTsjGTojGTkiGTgiGTchGTYhGTUgGTQfGTMfGTIeGTEeGTAdGS8cGS4cGS0bGSwaGSwZGSsZGSoYGCkXGCgXGCcWGCYVGCUUFyQTFyMT")),
  speed_r: O(I("FyMTFyQTGCUUGCYVGCcWGCgXGCkXGSoYGSsZGSwZGSwaGS0bGS4cGS8cGTAdGTEeGTIeGTMfGTQfGTUgGTYhGTchGTgiGTkiGTojGTsjGTwkGT0kGD4lGD8lGD8mGEAmF0EnF0InF0MnF0QoFkUoFkYpFkcpFUgpFUkqFEoqFEsqFEwqE00rE04rEk8rElArEVEsEVIsEFMsEFQsEFQsD1UsD1YsDlctDlgtDVktDVotDFstDFwtDF0tC14tC18tC2AtC2EtC2ItC2MsC2MsC2QsC2UsDGYsDGcsDWgrDWkrDmorD2srD2wrEGwqEW0qEm4qE28pFXApFnEpF3IoGHMoGnMnG3QnHHUnHnYmH3cmIXglInglJHkkJXokJ3sjKHwjKnwiLH0hLX4hL38gMX8gMoAfNIEeNoIeOIMdOYMcO4QcPYUbP4UaQIYZQocZRIgYRogXSIkWSYoWS4oVTYsUT4wTUYwSUo0SVI4RVo4QWI8PWpAPXJAOXZENX5IMYZILY5MLZZQKZpQJaJUJapUIbJYHbpcHcJcHcZgGc5kGdZkGd5oGeZoGepsGfJwGfpwGgJ0GgZ0Gg54HhZ8Hh58IiKAIiqAJjKEKjqILj6IMkaMNk6MOlaQPlqUQmKUSmqYTm6YUnacVn6gXoKgYoqkZpKkbpaocp6seqasfqqwgrK0ira0jr64lsa4nsq8otLAqtbArt7EtuLIvurIwu7MyvbQ0vrQ2wLU3wbY5w7c7xLc9xbg/x7lByLlDybpFy7tGzLxIzb1Kzr1M0L5P0b9R0sBT08FV1MFX1cJZ1sNb18Rd2MVf2cZh2sdk28hm3Mlo3cpq3sts38xu4M1x4c1z4s51489349B55NJ75dN+5tSA59WC59aE6NeG6diJ6tmL6tqN69uP7NyR7d2T7d6W7t+Y7+Ga7+Kc8OOe8eSg8eWi8ual8+en8+mp9Oqr9eut9uyv9u2x9+609/C2+PG4+fK6+fO8+vS++/bA/PfC/PjF/fnH/vrJ/vzL//3N")),
  tarn: O(I("FyMOGCUOGScOGykPHCoPHSwPHy4QIDAQITEQIjMQIzUQJTcQJjgQJzoQKDwQKj0QKz8PLEEPLkIPL0QOMEYOMkcNNEkMNkoMOUsMPE0NP04OQk8PRFAQR1ERSlMSTVQTT1UUUlYVVVcWV1gXWlkYXVsZYFwaYl0aZV4baF8ca2AdbWEecGIfc2MgdmQheGYhe2cifmgjgWkkhGolhmsmiWwnjG0nj24okm8plXAqmHErm3IsnnMtoHQuo3UvpnYwqXcxrHgyr3kzsno1tXs2uHw3u305vn46wX88xIA+xoFByYJEy4RIzIZMzYhPzopTz4xX0I9a0ZFd0pNh0pZk05ho1Jpr1Zxv1p9y16F12KN52aZ82qiA26qD262H3K+K3bGO3rOR37aV4LiY4bqc4r2f47+j5MGm5cSq5sat58ix6Mu06c246tC769K/7NTC7dfG79nJ8NvN8d7R8uDU8+PY9OXb9ujf9+ri+Ozl+e/p+vHs+/Pv/PXy/Pb0/Pf2/Pf2/Pf1+/bz+/Xw+fTt+PLq9vDn9O7j8uzg8Orc7+jY7ebV6+TR6eLN59/K5d3G49vC4dm/39e73da42tS019Ky1NGv0c+tzs6ry8yqx8uoxMmnwcimvsalusSkt8OjtMGiscChrr6gq72fqLuepbmdoricn7abnLWambOZl7KYlLCXka6Wjq2Vi6uUiKqThaiSgqeSf6WRfKSQeaKPdqGOc5+NcJ6MbZyLapuKZ5qJZJiJYZeIXpWHWpSGV5KFVJGFUY+ETo6DSoyDR4uCRImCQYiBPYaAOoWAN4N/NIF/MYB+Ln5+LHx9Knt9J3l8JXd8JHV7InR6IXJ6IHB5IG54H2x3H2p2Hml2Hmd1HWV0HWNzHGFyHF9xG11wGlxvGlpvGVhuGFZtGFRsF1NrFlFrFU9qFE1pE0toEkloEUhnEEZmEERlD0JlDkBkDT5jDDxjCztiCjliCTdhCTVgCTNgCTFfCi9eCy1dDCpbDShZDiZYDiRWDyJUDyBSEB5P")),
  tarn_r: O(I("EB5PDyBSDyJUDiRWDiZYDShZDCpbCy1dCi9eCTFfCTNgCTVgCTdhCjliCztiDDxjDT5jDkBkD0JlEERlEEZmEUhnEkloE0toFE1pFU9qFlFrF1NrGFRsGFZtGVhuGlpvGlxvG11wHF9xHGFyHWNzHWV0Hmd1Hml2H2p2H2x3IG54IHB5IXJ6InR6JHV7JXd8J3l8Knt9LHx9Ln5+MYB+NIF/N4N/OoWAPYaAQYiBRImCR4uCSoyDTo6DUY+EVJGFV5KFWpSGXpWHYZeIZJiJZ5qJapuKbZyLcJ6Mc5+NdqGOeaKPfKSQf6WRgqeShaiSiKqTi6uUjq2Vka6WlLCXl7KYmbOZnLWan7aboricpbmdqLueq72frr6gscChtMGit8OjusSkvsalwcimxMmnx8uoy8yqzs6r0c+t1NGv19Ky2tS03da439e74dm/49vC5d3G59/K6eLN6+TR7ebV7+jY8Orc8uzg9O7j9vDn+PLq+fTt+/Xw+/bz/Pf1/Pf2/Pf2/Pb0/PXy+/Pv+vHs+e/p+Ozl9+ri9ujf9OXb8+PY8uDU8d7R8NvN79nJ7dfG7NTC69K/6tC76c246Mu058ix5sat5cSq5MGm47+j4r2f4bqc4LiY37aV3rOR3bGO3K+K262H26qD2qiA2aZ82KN516F11p9y1Zxv1Jpr05ho0pZk0pNh0ZFd0I9az4xXzopTzYhPzIZMy4RIyYJExoFBxIA+wX88vn46u305uHw3tXs2sno1r3kzrHgyqXcxpnYwo3UvoHQunnMtm3IsmHErlXAqkm8pj24ojG0niWwnhmsmhGolgWkkfmgje2cieGYhdmQhc2MgcGIfbWEea2AdaF8cZV4bYl0aYFwaXVsZWlkYV1gXVVcWUlYVT1UUTVQTSlMSR1ERRFAQQk8PP04OPE0NOUsMNkoMNEkMMkcNMEYOL0QOLkIPLEEPKz8PKj0QKDwQJzoQJjgQJTcQIzUQIjMQITEQIDAQHy4QHSwPHCoPGykPGScOGCUOFyMO")),
  tempo: O(I("//b0/fXz/PTx+/Pw+fLu+PHt9/Dr9e/q9O7o8u3n8ezl8Ovk7uri7erh6+nf6uje6efd5+bb5uXa5OTY4+PX4uLW4OLU3+HT3eDR3N/Q297P2d3N2N3M1tzL1dvJ09rI0tnH0djFz9jEztfDzNbBy9XAydS/yNS+xtO8xdK7w9G6wtG5wNC3v8+2vc61vM60us2zucyyt8uwtsuvtMqus8mtscissMirrseqrMapq8WoqcWmqMSlpsOkpMOjo8KiocGhoMCgnsCfnL+fm76emb6dl72clryblLyakruZkbqYj7qXjbmXi7iWireViLeUhraThbWTg7WSgbSRf7OQfbOQfLKPerGOeLGOdrCNdK+Ncq+Mca6Lb62Lba2Ka6yKaauJZ6uJZaqIY6mIYamHX6iHXaeGW6aGWaaFV6WFVqSFVKSEUqOEUKKETqGDS6GDSaCDR5+CRZ+CQ56CQZ2CP5yBPZyBO5uBOpqBOJmBNpiANJiAMpeAMJaALpWALJR/KpN/KZN/J5J/JZF/JJB/Io9+IY5+H41+Ho1+HIx+G4t9Gop9GYl9F4h9Fod8FoZ8FYV8FIR8E4R7E4N7EoJ7EoF7EYB6EX96EX56EX15EXx5EXt5EXp4EXl4EXh4EXd3EXZ3EnZ2EnV2EnR2E3N1E3J1E3F0FHB0FG9zFG5zFW1zFWxyFmtyFmpxFmlxF2hwF2dwF2ZvGGVvGGVuGGRuGWNtGWJtGWFsGWBsGl9rGl5rGl1qGlxqGltpG1poG1loG1hnG1hnG1dmG1ZmHFVlHFRlHFNkHFJjHFFjHFBiHE9iHE5hHE1hHExgHExfHEtfHEpeHEleHEhdHEddHEZcHEVbHERbHENaHEJaHEJZHEFYHEBYGz9XGz5XGz1WGzxWGztVGzpUGzlUGzhTGjdTGjZSGjZRGjVRGjRQGjNQGTJPGTFPGTBOGS9NGS5NGC1MGCxMGCtLGCpLGClKFyhKFydJFyZIFyVIFyRHFiNHFiJGFiFGFiBFFR9FFR5EFR1E")),
  tempo_r: O(I("FR1EFR5EFR9FFiBFFiFGFiJGFiNHFyRHFyVIFyZIFydJFyhKGClKGCpLGCtLGCxMGC1MGS5NGS9NGTBOGTFPGTJPGjNQGjRQGjVRGjZRGjZSGjdTGzhTGzlUGzpUGztVGzxWGz1WGz5XGz9XHEBYHEFYHEJZHEJaHENaHERbHEVbHEZcHEddHEhdHEleHEpeHEtfHExfHExgHE1hHE5hHE9iHFBiHFFjHFJjHFNkHFRlHFVlG1ZmG1dmG1hnG1hnG1loG1poGltpGlxqGl1qGl5rGl9rGWBsGWFsGWJtGWNtGGRuGGVuGGVvF2ZvF2dwF2hwFmlxFmpxFmtyFWxyFW1zFG5zFG9zFHB0E3F0E3J1E3N1EnR2EnV2EnZ2EXZ3EXd3EXh4EXl4EXp4EXt5EXx5EX15EX56EX96EYB6EoF7EoJ7E4N7E4R7FIR8FYV8FoZ8Fod8F4h9GYl9Gop9G4t9HIx+Ho1+H41+IY5+Io9+JJB/JZF/J5J/KZN/KpN/LJR/LpWAMJaAMpeANJiANpiAOJmBOpqBO5uBPZyBP5yBQZ2CQ56CRZ+CR5+CSaCDS6GDTqGDUKKEUqOEVKSEVqSFV6WFWaaFW6aGXaeGX6iHYamHY6mIZaqIZ6uJaauJa6yKba2Kb62Lca6Lcq+MdK+NdrCNeLGOerGOfLKPfbOQf7OQgbSRg7WShbWThraTiLeUireVi7iWjbmXj7qXkbqYkruZlLyalrybl72cmb6dm76enL+fnsCfoMCgocGho8KipMOjpsOkqMSlqcWmq8WorMaprseqsMirsciss8mttMqutsuvt8uwucyyus2zvM60vc61v8+2wNC3wtG5w9G6xdK7xtO8yNS+ydS/y9XAzNbBztfDz9jE0djF0tnH09rI1dvJ1tzL2N3M2d3N297P3N/Q3eDR3+HT4OLU4uLW4+PX5OTY5uXa5+bb6efd6uje6+nf7erh7uri8Ovk8ezl8u3n9O7o9e/q9/Dr+PHt+fLu+/Pw/PTx/fXz//b0")),
  thermal: O(I("BCMzBCQ1BCU3BCU5BSY7BSc9BSc/BShBBSlDBilFBipHBitJBytLByxNByxQCC1SCC5UCS5WCS9ZCi9bCzBdDDBgDDBiDTFlDjFnDzJqEDJsEjJvEzNyFDN0FjN3FzN6GTN8GjR/HDSCHjSEHzSHITSKIzSMJTSPJzSRKjOTLDOVLjOXMDOZMzObNTOcNzOdOTOePDOfPjSfQDSfQjSgRDWgRjWgRzagSTafSzefTTefTjieUDmeUjmdUzqdVTudVjucWDycWT2bWz2bXD6aXj+aXz+ZYECZYkGYY0GYZUKXZkOXZ0OWaUSWakWVbEWVbUaUbkeUcEeUcUiTckiTdEmSdUqSdkqSeEuReUuRekyRfE2QfU2Qfk6QgE6PgU+Pg1CPhFCOhVGOh1GOiFKNiVKNi1ONjFOMjlSMj1SMkFWLklWLk1aLlVaKlleKl1eKmViJmliJnFmJnVmIn1qIoFqHoluHo1uGpVyGplyGqF2FqV2Eq12ErF6Drl6Dr1+CsV+CsmCBtGCAtWGAt2F/uGJ+umJ+u2J9vWN8vmN7wGR7wWR6w2V5xGV4xmZ3x2Z2yWd1ymd0zGhzzWhyzmlx0Glw0Wpv02pu1Gtt1mxs12xr2G1q2m5p225o3G9m3nBl33Bk4HFj4XJi43Jg5HNf5XRe5nVd53Zb6Hda6nhZ63lY7HlW7XpV7ntU7n1T735S8H9Q8YBP8oFO84JN84NM9IVL9YZK9YdJ9ohI9opH94tG94xF+I5E+I9D+ZFD+ZJC+ZNB+pVB+pZA+pg/+5k/+5s++5w++54++589+6E9/KM9/KQ9/KY8/Kc8/Kk8/Ko8/Kw8/K48/K88/LE8+7I9+7Q9+7Y9+7c9+7k++7s++7w++r4/+r8/+sFA+sNA+cRB+cZB+chC+MlD+MtD+M1E985F99BF99JG9tNH9tVH9ddI9dhJ9NpK9NxL891L899M8uFN8uJO8eRP8eZQ8OhR7+lR7+tS7u1T7e5U7fBV7PJW6/RX6vVY6vdZ6fla6Ppb")),
  thermal_r: O(I("6Ppb6fla6vdZ6vVY6/RX7PJW7fBV7e5U7u1T7+tS7+lR8OhR8eZQ8eRP8uJO8uFN899M891L9NxL9NpK9dhJ9ddI9tVH9tNH99JG99BF985F+M1E+MtD+MlD+chC+cZB+cRB+sNA+sFA+r8/+r4/+7w++7s++7k++7c9+7Y9+7Q9+7I9/LE8/K88/K48/Kw8/Ko8/Kk8/Kc8/KY8/KQ9/KM9+6E9+589+54++5w++5s++5k/+pg/+pZA+pVB+ZNB+ZJC+ZFD+I9D+I5E94xF94tG9opH9ohI9YdJ9YZK9IVL84NM84JN8oFO8YBP8H9Q735S7n1T7ntU7XpV7HlW63lY6nhZ6Hda53Zb5nVd5XRe5HNf43Jg4XJi4HFj33Bk3nBl3G9m225o2m5p2G1q12xr1mxs1Gtt02pu0Wpv0GlwzmlxzWhyzGhzymd0yWd1x2Z2xmZ3xGV4w2V5wWR6wGR7vmN7vWN8u2J9umJ+uGJ+t2F/tWGAtGCAsmCBsV+Cr1+Crl6DrF6Dq12EqV2EqF2FplyGpVyGo1uGoluHoFqHn1qInVmInFmJmliJmViJl1eKlleKlVaKk1aLklWLkFWLj1SMjlSMjFOMi1ONiVKNiFKNh1GOhVGOhFCOg1CPgU+PgE6Pfk6QfU2QfE2QekyReUuReEuRdkqSdUqSdEmSckiTcUiTcEeUbkeUbUaUbEWVakWVaUSWZ0OWZkOXZUKXY0GYYkGYYECZXz+ZXj+aXD6aWz2bWT2bWDycVjucVTudUzqdUjmdUDmeTjieTTefSzefSTafRzagRjWgRDWgQjSgQDSfPjSfPDOfOTOeNzOdNTOcMzObMDOZLjOXLDOVKjOTJzSRJTSPIzSMITSKHzSHHjSEHDSCGjR/GTN8FzN6FjN3FDN0EzNyEjJvEDJsDzJqDjFnDTFlDDBiDDBgCzBdCi9bCS9ZCS5WCC5UCC1SByxQByxNBytLBitJBipHBilFBSlDBShBBSc/BSc9BSY7BCU5BCU3BCQ1BCMz")),
  topo: O(I("KBosKRwvKx0yLB80LSA3LyI6MCM9MSVAMiZDNChGNSlJNipMNyxPOC1SOS9VOjBYOzJcPDNfPTViPjZmPzhpPzlsQDtwQDxzQT52QUB6QUF9QkOAQUWDQUeFQUmIQUuKQE2MQE+NP1KPP1SQPlaRPliSPlqSPlyTPl+TPmGUPmOUPmWVPmeVPmmWPmuWP22XP2+XQHGXQHOYQHWYQXeZQnmZQnuZQ32aQ3+aRIGbRIObRYWcRoecRomdR4udSI2dSI+eSZGeSpOfSpWfS5egTJmgTZuhTZ2hTp+hT6GiUKOiUaWiUaejUqmjU6ujVa2jVq+kV7GkWLOkWrakW7ikXbqkX7ykYb6kY8CkZcKkZ8OkasWkbcejcMmjc8ujds2jes6jfdCjgdKjhdOjidWjjdejktikltqkmtuln92lo96mp+CnrOGosOKpteSqueWsveetweivxuqwyuuyzuyz0u611++32/G53/K74/S95/W/6/fB7/jE8/rG9/vI+/3LDSUUDicVDykVECoWESwXEi4XEzAYFDIYFTMZFjUaFzcaFzkbGDobGTwcGj4cG0AcG0EdHEMdHUUdHkceH0geIEoeIUweI04eJU8eJ1EeKlIeLVMfMFUgM1YiNlcjOVglPFomP1soQVwqRF0rR18tSWAvTGEwTmIxUWMzVGU0VmY1WWc2XGg3Xmo4YWs5ZGw6Zm06aW87a3A8bnE8cXI9c3Q9dnU+eXY+e3c+fnk/gXo/g3s/hnw/iX5AjH9AjoBAkYFAlINAloRAmYVAnIZAn4hAoYlApIo/p4w/qo0/rY4/sI8/s5E/tpI/uZM+vJQ+v5U/wZdBw5lFxJtIxZ1Mxp9Qx6FTyKNXyqVay6dezKlhzatlzq1oz7Bs0LJv0bRz0rZ207h61Lt91b2B1r+E18GI2MOL2saP28iS3MqW3cyZ3s+d39Gg4NOk4tWn49ir5Nqu5dyy5t+26OG56eO96ubA7OjE7erH7u3L8O/P8fHS8vTW9PbZ9fnd9/vh+f3k")),
  topo_r: O(I("+f3k9/vh9fnd9PbZ8vTW8fHS8O/P7u3L7erH7OjE6ubA6eO96OG55t+25dyy5Nqu49ir4tWn4NOk39Gg3s+d3cyZ3MqW28iS2saP2MOL18GI1r+E1b2B1Lt907h60rZ20bRz0LJvz7Bszq1ozatlzKlhy6deyqVayKNXx6FTxp9QxZ1MxJtIw5lFwZdBv5U/vJQ+uZM+tpI/s5E/sI8/rY4/qo0/p4w/pIo/oYlAn4hAnIZAmYVAloRAlINAkYFAjoBAjH9AiX5Ahnw/g3s/gXo/fnk/e3c+eXY+dnU+c3Q9cXI9bnE8a3A8aW87Zm06ZGw6YWs5Xmo4XGg3WWc2VmY1VGU0UWMzTmIxTGEwSWAvR18tRF0rQVwqP1soPFomOVglNlcjM1YiMFUgLVMfKlIeJ1EeJU8eI04eIUweIEoeH0geHkceHUUdHEMdG0EdG0AcGj4cGTwcGDobFzkbFzcaFjUaFTMZFDIYEzAYEi4XESwXECoWDykVDicVDSUU+/3L9/vI8/rG7/jE6/fB5/W/4/S93/K72/G51++30u61zuyzyuuyxuqwweivveetueWsteSqsOKprOGop+Cno96mn92lmtulltqkktikjdejidWjhdOjgdKjfdCjes6jds2jc8ujcMmjbcejasWkZ8OkZcKkY8CkYb6kX7ykXbqkW7ikWrakWLOkV7GkVq+kVa2jU6ujUqmjUaejUaWiUKOiT6GiTp+hTZ2hTZuhTJmgS5egSpWfSpOfSZGeSI+eSI2dR4udRomdRoecRYWcRIObRIGbQ3+aQ32aQnuZQnmZQXeZQHWYQHOYQHGXP2+XP22XPmuWPmmWPmeVPmWVPmOUPmGUPl+TPlyTPlqSPliSPlaRP1SQP1KPQE+NQE2MQUuKQUmIQUeFQUWDQkOAQUF9QUB6QT52QDxzQDtwPzlsPzhpPjZmPTViPDNfOzJcOjBYOS9VOC1SNyxPNipMNSlJNChGMiZDMSVAMCM9LyI6LSA3LB80Kx0yKRwvKBos")),
  turbid: O(I("6far6PWq6POo5/Kn5vGl5vCk5e+i5e6h5Oyf5Oue4+qc4+mb4uia4ueY4eWX4OSV4OOU3+KS3+GR3uCP3t+O3d2N3dyL3NuK3NqI29mH29iG2teE2tWD2dSC2dOA2dJ/2NF+2NB8189718561sx41st31cp21cl01Mhz1Mdy08Zx08Vv08Nu0sJt0sFs0cBr0b9p0L5o0L1nz7xmz7tlz7pkzrhizrdhzbZgzbVfzLRezLNdy7Jcy7FbyrBayq9Zyq5YyaxXyatWyKpVyKlUx6hTx6dSxqZRxqVRxaRQxaNPxKJOxKFNw6BNw59Mwp5LwpxKwZtKwZpJwJlIwJhIv5dHv5ZHvpVGvZRFvZNFvJJEvJFEu5BDu49Duo5CuY1CuYxCuItBt4pBt4lAtolAtohAtYdAtIY/s4U/s4Q/soM+sYI+sYE+sIA+r389r349rn09rX09rHw9rHs9q3o8qnk8qXg8qHc8qHc8p3Y8pnU8pXQ8pHM7pHI7o3I7onE7oXA7oG87n247nm47nm07nWw7nGs7m2s7mmo7mWk7mGg7l2g6lmc6lmY6lWU6lGU6k2Q6kmM6kWI6kGI6j2E6jmA6jWA6jF86i146il46iV06iFw6h1w5hls5hVo5hFo5g1k5glg5gVg5gFc5f1Y5flY5fVU4fFQ4e1Q4elM4eVM4eFI4d1E4dlE4dVA3dE83c083ck43cU43cE03b0w2bkw2bUs2bEs2a0o1akk1aUk1Z0g1Zkg1ZUc0ZEY0Y0Y0YkU0YUUzYEQzX0MzXkMzXUIyXEIyW0EyWkExWUAxWD8xVz8wVj4wVT4wVD0wUzwvUjwvUTsvUDsuTzouTjkuTTktSzgtSjgsSTcsSDYsRzYrRjUrRTUrRDQqQzMqQjMpQTIpQDIpPzEoPjAoPTAnPC8nOy8nOi4mOS0mOC0lNywlNiskNSskNCokMyojMikjMSgiMCgiLychLiYhLSYgLCUgKyQfKiQfKSMfKCMeJyIeJiEdJSEdJCAcIx8cIh8b")),
  turbid_r: O(I("Ih8bIx8cJCAcJSEdJiEdJyIeKCMeKSMfKiQfKyQfLCUgLSYgLiYhLychMCgiMSgiMikjMyojNCokNSskNiskNywlOC0lOS0mOi4mOy8nPC8nPTAnPjAoPzEoQDIpQTIpQjMpQzMqRDQqRTUrRjUrRzYrSDYsSTcsSjgsSzgtTTktTjkuTzouUDsuUTsvUjwvUzwvVD0wVT4wVj4wVz8wWD8xWUAxWkExW0EyXEIyXUIyXkMzX0MzYEQzYUUzYkU0Y0Y0ZEY0ZUc0Zkg1Z0g1aUk1akk1a0o1bEs2bUs2bkw2b0w2cE03cU43ck43c083dE83dVA3dlE4d1E4eFI4eVM4elM4e1Q4fFQ4fVU4flY5f1Y5gFc5gVg5glg5g1k5hFo5hVo5hls5h1w5iFw6iV06il46i146jF86jWA6jmA6j2E6kGI6kWI6kmM6k2Q6lGU6lWU6lmY6lmc6l2g6mGg7mWk7mmo7m2s7nGs7nWw7nm07nm47n247oG87oXA7onE7o3I7pHI7pHM7pXQ8pnU8p3Y8qHc8qHc8qXg8qnk8q3o8rHs9rHw9rX09rn09r349r389sIA+sYE+sYI+soM+s4Q/s4U/tIY/tYdAtohAtolAt4lAt4pBuItBuYxCuY1Cuo5Cu49Du5BDvJFEvJJEvZNFvZRFvpVGv5ZHv5dHwJhIwJlIwZpJwZtKwpxKwp5Lw59Mw6BNxKFNxKJOxaNPxaRQxqVRxqZRx6dSx6hTyKlUyKpVyatWyaxXyq5Yyq9ZyrBay7Fby7JczLNdzLRezbVfzbZgzrdhzrhiz7pkz7tlz7xm0L1n0L5o0b9p0cBr0sFs0sJt08Nu08Vv08Zx1Mdy1Mhz1cl01cp21st31sx4185618972NB82NF+2dJ/2dOA2dSC2tWD2teE29iG29mH3NqI3NuK3dyL3d2N3t+O3uCP3+GR3+KS4OOU4OSV4eWX4ueY4uia4+mb4+qc5Oue5Oyf5e6h5e+i5vCk5vGl5/Kn6POo6PWq6far"))
};
function Et(e) {
  for (var t = e.length / 6 | 0, n = new Array(t), i = 0; i < t; ) n[i] = "#" + e.slice(i * 6, ++i * 6);
  return n;
}
function lr(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function Lo(e, t) {
  var n = Object.create(e.prototype);
  for (var i in t) n[i] = t[i];
  return n;
}
function gn() {
}
var en = 0.7, zn = 1 / en, Me = "\\s*([+-]?\\d+)\\s*", nn = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Yt = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", Na = /^#([0-9a-f]{3,8})$/, Fa = new RegExp(`^rgb\\(${Me},${Me},${Me}\\)$`), Pa = new RegExp(`^rgb\\(${Yt},${Yt},${Yt}\\)$`), Ra = new RegExp(`^rgba\\(${Me},${Me},${Me},${nn}\\)$`), Ta = new RegExp(`^rgba\\(${Yt},${Yt},${Yt},${nn}\\)$`), Aa = new RegExp(`^hsl\\(${nn},${Yt},${Yt}\\)$`), Ca = new RegExp(`^hsla\\(${nn},${Yt},${Yt},${nn}\\)$`), Nr = {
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
lr(gn, fr, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: Fr,
  // Deprecated! Use color.formatHex.
  formatHex: Fr,
  formatHex8: Ua,
  formatHsl: Ia,
  formatRgb: Pr,
  toString: Pr
});
function Fr() {
  return this.rgb().formatHex();
}
function Ua() {
  return this.rgb().formatHex8();
}
function Ia() {
  return Ho(this).formatHsl();
}
function Pr() {
  return this.rgb().formatRgb();
}
function fr(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = Na.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? Rr(t) : n === 3 ? new Mt(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? En(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? En(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = Fa.exec(e)) ? new Mt(t[1], t[2], t[3], 1) : (t = Pa.exec(e)) ? new Mt(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = Ra.exec(e)) ? En(t[1], t[2], t[3], t[4]) : (t = Ta.exec(e)) ? En(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = Aa.exec(e)) ? Cr(t[1], t[2] / 100, t[3] / 100, 1) : (t = Ca.exec(e)) ? Cr(t[1], t[2] / 100, t[3] / 100, t[4]) : Nr.hasOwnProperty(e) ? Rr(Nr[e]) : e === "transparent" ? new Mt(NaN, NaN, NaN, 0) : null;
}
function Rr(e) {
  return new Mt(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function En(e, t, n, i) {
  return i <= 0 && (e = t = n = NaN), new Mt(e, t, n, i);
}
function Oa(e) {
  return e instanceof gn || (e = fr(e)), e ? (e = e.rgb(), new Mt(e.r, e.g, e.b, e.opacity)) : new Mt();
}
function Yn(e, t, n, i) {
  return arguments.length === 1 ? Oa(e) : new Mt(e, t, n, i ?? 1);
}
function Mt(e, t, n, i) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +i;
}
lr(Mt, Yn, Lo(gn, {
  brighter(e) {
    return e = e == null ? zn : Math.pow(zn, e), new Mt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? en : Math.pow(en, e), new Mt(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new Mt(he(this.r), he(this.g), he(this.b), Wn(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: Tr,
  // Deprecated! Use color.formatHex.
  formatHex: Tr,
  formatHex8: Da,
  formatRgb: Ar,
  toString: Ar
}));
function Tr() {
  return `#${ce(this.r)}${ce(this.g)}${ce(this.b)}`;
}
function Da() {
  return `#${ce(this.r)}${ce(this.g)}${ce(this.b)}${ce((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Ar() {
  const e = Wn(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${he(this.r)}, ${he(this.g)}, ${he(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Wn(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function he(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function ce(e) {
  return e = he(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Cr(e, t, n, i) {
  return i <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Ct(e, t, n, i);
}
function Ho(e) {
  if (e instanceof Ct) return new Ct(e.h, e.s, e.l, e.opacity);
  if (e instanceof gn || (e = fr(e)), !e) return new Ct();
  if (e instanceof Ct) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, i = e.b / 255, r = Math.min(t, n, i), o = Math.max(t, n, i), s = NaN, a = o - r, l = (o + r) / 2;
  return a ? (t === o ? s = (n - i) / a + (n < i) * 6 : n === o ? s = (i - t) / a + 2 : s = (t - n) / a + 4, a /= l < 0.5 ? o + r : 2 - o - r, s *= 60) : a = l > 0 && l < 1 ? 0 : s, new Ct(s, a, l, e.opacity);
}
function La(e, t, n, i) {
  return arguments.length === 1 ? Ho(e) : new Ct(e, t, n, i ?? 1);
}
function Ct(e, t, n, i) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +i;
}
lr(Ct, La, Lo(gn, {
  brighter(e) {
    return e = e == null ? zn : Math.pow(zn, e), new Ct(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? en : Math.pow(en, e), new Ct(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, i = n + (n < 0.5 ? n : 1 - n) * t, r = 2 * n - i;
    return new Mt(
      bi(e >= 240 ? e - 240 : e + 120, r, i),
      bi(e, r, i),
      bi(e < 120 ? e + 240 : e - 120, r, i),
      this.opacity
    );
  },
  clamp() {
    return new Ct(Ur(this.h), xn(this.s), xn(this.l), Wn(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Wn(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${Ur(this.h)}, ${xn(this.s) * 100}%, ${xn(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function Ur(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function xn(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function bi(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function Ha(e, t, n, i, r) {
  var o = e * e, s = o * e;
  return ((1 - 3 * e + 3 * o - s) * t + (4 - 6 * o + 3 * s) * n + (1 + 3 * e + 3 * o - 3 * s) * i + s * r) / 6;
}
function Ja(e) {
  var t = e.length - 1;
  return function(n) {
    var i = n <= 0 ? n = 0 : n >= 1 ? (n = 1, t - 1) : Math.floor(n * t), r = e[i], o = e[i + 1], s = i > 0 ? e[i - 1] : 2 * r - o, a = i < t - 1 ? e[i + 2] : 2 * o - r;
    return Ha((n - i / t) * t, s, r, o, a);
  };
}
const Jo = (e) => () => e;
function Za(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function za(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(i) {
    return Math.pow(e + i * t, n);
  };
}
function Ya(e) {
  return (e = +e) == 1 ? Zo : function(t, n) {
    return n - t ? za(t, n, e) : Jo(isNaN(t) ? n : t);
  };
}
function Zo(e, t) {
  var n = t - e;
  return n ? Za(e, n) : Jo(isNaN(e) ? t : e);
}
(function e(t) {
  var n = Ya(t);
  function i(r, o) {
    var s = n((r = Yn(r)).r, (o = Yn(o)).r), a = n(r.g, o.g), l = n(r.b, o.b), f = Zo(r.opacity, o.opacity);
    return function(c) {
      return r.r = s(c), r.g = a(c), r.b = l(c), r.opacity = f(c), r + "";
    };
  }
  return i.gamma = e, i;
})(1);
function Wa(e) {
  return function(t) {
    var n = t.length, i = new Array(n), r = new Array(n), o = new Array(n), s, a;
    for (s = 0; s < n; ++s)
      a = Yn(t[s]), i[s] = a.r || 0, r[s] = a.g || 0, o[s] = a.b || 0;
    return i = e(i), r = e(r), o = e(o), a.opacity = 1, function(l) {
      return a.r = i(l), a.g = r(l), a.b = o(l), a + "";
    };
  };
}
var Va = Wa(Ja);
const Tt = (e) => Va(e[e.length - 1]);
var qa = new Array(3).concat(
  "d8b365f5f5f55ab4ac",
  "a6611adfc27d80cdc1018571",
  "a6611adfc27df5f5f580cdc1018571",
  "8c510ad8b365f6e8c3c7eae55ab4ac01665e",
  "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e",
  "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e",
  "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e",
  "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30",
  "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30"
).map(Et);
const Ir = Tt(qa);
var Ka = new Array(3).concat(
  "ef8a62f7f7f767a9cf",
  "ca0020f4a58292c5de0571b0",
  "ca0020f4a582f7f7f792c5de0571b0",
  "b2182bef8a62fddbc7d1e5f067a9cf2166ac",
  "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac",
  "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac",
  "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac",
  "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061",
  "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061"
).map(Et);
const Or = Tt(Ka);
var Ba = new Array(3).concat(
  "fc8d59ffffbf91bfdb",
  "d7191cfdae61abd9e92c7bb6",
  "d7191cfdae61ffffbfabd9e92c7bb6",
  "d73027fc8d59fee090e0f3f891bfdb4575b4",
  "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4",
  "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4",
  "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4",
  "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695",
  "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695"
).map(Et);
const Dr = Tt(Ba);
var Qa = new Array(3).concat(
  "fc8d59ffffbf99d594",
  "d7191cfdae61abdda42b83ba",
  "d7191cfdae61ffffbfabdda42b83ba",
  "d53e4ffc8d59fee08be6f59899d5943288bd",
  "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd",
  "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd",
  "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd",
  "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2",
  "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2"
).map(Et);
const Lr = Tt(Qa);
var Xa = new Array(3).concat(
  "e0ecf49ebcda8856a7",
  "edf8fbb3cde38c96c688419d",
  "edf8fbb3cde38c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68856a7810f7c",
  "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b",
  "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b"
).map(Et);
const $a = Tt(Xa);
var tc = new Array(3).concat(
  "fee8c8fdbb84e34a33",
  "fef0d9fdcc8afc8d59d7301f",
  "fef0d9fdcc8afc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59e34a33b30000",
  "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000",
  "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000"
).map(Et);
const ec = Tt(tc);
var nc = new Array(3).concat(
  "ece2f0a6bddb1c9099",
  "f6eff7bdc9e167a9cf02818a",
  "f6eff7bdc9e167a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf1c9099016c59",
  "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450",
  "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636"
).map(Et);
const ic = Tt(nc);
var rc = new Array(3).concat(
  "edf8b17fcdbb2c7fb8",
  "ffffcca1dab441b6c4225ea8",
  "ffffcca1dab441b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c42c7fb8253494",
  "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84",
  "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58"
).map(Et);
const oc = Tt(rc);
var sc = new Array(3).concat(
  "ffeda0feb24cf03b20",
  "ffffb2fecc5cfd8d3ce31a1c",
  "ffffb2fecc5cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cf03b20bd0026",
  "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026",
  "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026"
).map(Et);
const ac = Tt(sc);
var cc = new Array(3).concat(
  "deebf79ecae13182bd",
  "eff3ffbdd7e76baed62171b5",
  "eff3ffbdd7e76baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed63182bd08519c",
  "eff3ffc6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594",
  "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b"
).map(Et);
const lc = Tt(cc);
var fc = new Array(3).concat(
  "e5f5e0a1d99b31a354",
  "edf8e9bae4b374c476238b45",
  "edf8e9bae4b374c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47631a354006d2c",
  "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32",
  "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b"
).map(Et);
const uc = Tt(fc);
var hc = new Array(3).concat(
  "f0f0f0bdbdbd636363",
  "f7f7f7cccccc969696525252",
  "f7f7f7cccccc969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696636363252525",
  "f7f7f7d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525",
  "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000"
).map(Et);
const dc = Tt(hc);
function Hr(e) {
  return e = Math.max(0, Math.min(1, e)), "rgb(" + Math.max(0, Math.min(255, Math.round(34.61 + e * (1172.33 - e * (10793.56 - e * (33300.12 - e * (38394.49 - e * 14825.05))))))) + ", " + Math.max(0, Math.min(255, Math.round(23.31 + e * (557.33 + e * (1225.33 - e * (3574.96 - e * (1073.77 + e * 707.56))))))) + ", " + Math.max(0, Math.min(255, Math.round(27.2 + e * (3211.1 - e * (15327.97 - e * (27814 - e * (22569.18 - e * 6838.66))))))) + ")";
}
function ci(e) {
  var t = e.length;
  return function(n) {
    return e[Math.max(0, Math.min(t - 1, Math.floor(n * t)))];
  };
}
const pc = ci(Et("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var mc = ci(Et("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf")), gc = ci(Et("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4")), bc = ci(Et("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
function zo(e) {
  const t = e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (t) return [+t[1], +t[2], +t[3]];
  const n = e.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16)
  ];
}
function pt(e) {
  return (t) => zo(e(Math.max(0, Math.min(1, t))));
}
function Je(e) {
  return (t) => zo(e(1 - Math.max(0, Math.min(1, t))));
}
const yi = {
  // Perceptually uniform sequential / rainbow
  viridis: pt(pc),
  plasma: pt(bc),
  inferno: pt(gc),
  magma: pt(mc),
  turbo: pt(Hr),
  turbo_r: Je(Hr),
  // Diverging — most useful for anomalies
  RdYlBu: pt(Dr),
  RdYlBu_r: Je(Dr),
  // warm=red, cold=blue (standard temp anomaly)
  RdBu: pt(Or),
  RdBu_r: Je(Or),
  BrBG: pt(Ir),
  // brown-wet / green-dry — precip anomaly standard
  BrBG_r: Je(Ir),
  Spectral: pt(Lr),
  Spectral_r: Je(Lr),
  // Sequential multi-hue
  BuPu: pt($a),
  YlGnBu: pt(oc),
  // good for precip
  PuBuGn: pt(ic),
  // good for SST
  OrRd: pt(ec),
  YlOrRd: pt(ac),
  Blues: pt(lc),
  Greens: pt(uc),
  Greys: pt(dc)
  // cloud cover, wind speed
}, uu = [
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
      "turbo",
      "turbo_r",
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
function Yo(e, t = 256) {
  const n = new Uint8Array(t * 3);
  for (let i = 0; i < t; i++) n.set(e(i / (t - 1)), i * 3);
  return n;
}
function ne(e) {
  if (typeof e == "function") return e;
  if (typeof e == "string") {
    if (yi[e]) return yi[e];
    if (gi[e]) return gi[e];
    const t = [...Object.keys(yi), ...Object.keys(gi)].join(", ");
    throw new Error(`terraplot: unknown colormap "${e}". Available: ${t}`);
  }
  throw new Error("terraplot: cmap must be a string or function");
}
function yc(e, t) {
  let n = 0;
  for (let i of e)
    i != null && (i = +i) >= i && ++n;
  return n;
}
function wc(e, t) {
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
class ee {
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
const vc = Math.sqrt(50), Sc = Math.sqrt(10), Ec = Math.sqrt(2);
function Vn(e, t, n) {
  const i = (t - e) / Math.max(0, n), r = Math.floor(Math.log10(i)), o = i / Math.pow(10, r), s = o >= vc ? 10 : o >= Sc ? 5 : o >= Ec ? 2 : 1;
  let a, l, f;
  return r < 0 ? (f = Math.pow(10, -r) / s, a = Math.round(e * f), l = Math.round(t * f), a / f < e && ++a, l / f > t && --l, f = -f) : (f = Math.pow(10, r) * s, a = Math.round(e / f), l = Math.round(t / f), a * f < e && ++a, l * f > t && --l), l < a && 0.5 <= n && n < 2 ? Vn(e, t, n * 2) : [a, l, f];
}
function xc(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [r, o, s] = i ? Vn(t, e, n) : Vn(e, t, n);
  if (!(o >= r)) return [];
  const a = o - r + 1, l = new Array(a);
  if (i)
    if (s < 0) for (let f = 0; f < a; ++f) l[f] = (o - f) / -s;
    else for (let f = 0; f < a; ++f) l[f] = (o - f) * s;
  else if (s < 0) for (let f = 0; f < a; ++f) l[f] = (r + f) / -s;
  else for (let f = 0; f < a; ++f) l[f] = (r + f) * s;
  return l;
}
function Mc(e, t, n) {
  return t = +t, e = +e, n = +n, Vn(e, t, n)[2];
}
function kc(e, t, n) {
  let i;
  for (; ; ) {
    const r = Mc(e, t, n);
    if (r === i || r === 0 || !isFinite(r))
      return [e, t];
    r > 0 ? (e = Math.floor(e / r) * r, t = Math.ceil(t / r) * r) : r < 0 && (e = Math.ceil(e * r) / r, t = Math.floor(t * r) / r), i = r;
  }
}
function Gc(e) {
  return Math.max(1, Math.ceil(Math.log(yc(e)) / Math.LN2) + 1);
}
function* _c(e) {
  for (const t of e)
    yield* t;
}
function ur(e) {
  return Array.from(_c(e));
}
function ve(e, t, n) {
  e = +e, t = +t, n = (r = arguments.length) < 2 ? (t = e, e = 0, 1) : r < 3 ? 1 : +n;
  for (var i = -1, r = Math.max(0, Math.ceil((t - e) / n)) | 0, o = new Array(r); ++i < r; )
    o[i] = e + i * n;
  return o;
}
var jc = Array.prototype, Nc = jc.slice;
function Fc(e, t) {
  return e - t;
}
function Pc(e) {
  for (var t = 0, n = e.length, i = e[n - 1][1] * e[0][0] - e[n - 1][0] * e[0][1]; ++t < n; ) i += e[t - 1][1] * e[t][0] - e[t - 1][0] * e[t][1];
  return i;
}
const Jr = (e) => () => e;
function Rc(e, t) {
  for (var n = -1, i = t.length, r; ++n < i; ) if (r = Tc(e, t[n])) return r;
  return 0;
}
function Tc(e, t) {
  for (var n = t[0], i = t[1], r = -1, o = 0, s = e.length, a = s - 1; o < s; a = o++) {
    var l = e[o], f = l[0], c = l[1], u = e[a], h = u[0], p = u[1];
    if (Ac(l, u, t)) return 0;
    c > i != p > i && n < (h - f) * (i - c) / (p - c) + f && (r = -r);
  }
  return r;
}
function Ac(e, t, n) {
  var i;
  return Cc(e, t, n) && Uc(e[i = +(e[0] === t[0])], n[i], t[i]);
}
function Cc(e, t, n) {
  return (t[0] - e[0]) * (n[1] - e[1]) === (n[0] - e[0]) * (t[1] - e[1]);
}
function Uc(e, t, n) {
  return e <= t && t <= n || n <= t && t <= e;
}
function Ic() {
}
var Vt = [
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
function Oc() {
  var e = 1, t = 1, n = Gc, i = l;
  function r(f) {
    var c = n(f);
    if (Array.isArray(c))
      c = c.slice().sort(Fc);
    else {
      const u = wc(f, Dc);
      for (c = xc(...kc(u[0], u[1], c), c); c[c.length - 1] >= u[1]; ) c.pop();
      for (; c[1] < u[0]; ) c.shift();
    }
    return c.map((u) => o(f, u));
  }
  function o(f, c) {
    const u = c == null ? NaN : +c;
    if (isNaN(u)) throw new Error(`invalid value: ${c}`);
    var h = [], p = [];
    return s(f, u, function(d) {
      i(d, f, u), Pc(d) > 0 ? h.push([d]) : p.push(d);
    }), p.forEach(function(d) {
      for (var b = 0, g = h.length, y; b < g; ++b)
        if (Rc((y = h[b])[0], d) !== -1) {
          y.push(d);
          return;
        }
    }), {
      type: "MultiPolygon",
      value: c,
      coordinates: h
    };
  }
  function s(f, c, u) {
    var h = new Array(), p = new Array(), d, b, g, y, v, m;
    for (d = b = -1, y = se(f[0], c), Vt[y << 1].forEach(w); ++d < e - 1; )
      g = y, y = se(f[d + 1], c), Vt[g | y << 1].forEach(w);
    for (Vt[y << 0].forEach(w); ++b < t - 1; ) {
      for (d = -1, y = se(f[b * e + e], c), v = se(f[b * e], c), Vt[y << 1 | v << 2].forEach(w); ++d < e - 1; )
        g = y, y = se(f[b * e + e + d + 1], c), m = v, v = se(f[b * e + d + 1], c), Vt[g | y << 1 | v << 2 | m << 3].forEach(w);
      Vt[y | v << 3].forEach(w);
    }
    for (d = -1, v = f[b * e] >= c, Vt[v << 2].forEach(w); ++d < e - 1; )
      m = v, v = se(f[b * e + d + 1], c), Vt[v << 2 | m << 3].forEach(w);
    Vt[v << 3].forEach(w);
    function w(S) {
      var E = [S[0][0] + d, S[0][1] + b], M = [S[1][0] + d, S[1][1] + b], G = a(E), _ = a(M), j, N;
      (j = p[G]) ? (N = h[_]) ? (delete p[j.end], delete h[N.start], j === N ? (j.ring.push(M), u(j.ring)) : h[j.start] = p[N.end] = { start: j.start, end: N.end, ring: j.ring.concat(N.ring) }) : (delete p[j.end], j.ring.push(M), p[j.end = _] = j) : (j = h[_]) ? (N = p[G]) ? (delete h[j.start], delete p[N.end], j === N ? (j.ring.push(M), u(j.ring)) : h[N.start] = p[j.end] = { start: N.start, end: j.end, ring: N.ring.concat(j.ring) }) : (delete h[j.start], j.ring.unshift(E), h[j.start = G] = j) : h[G] = p[_] = { start: G, end: _, ring: [E, M] };
    }
  }
  function a(f) {
    return f[0] * 2 + f[1] * (e + 1) * 4;
  }
  function l(f, c, u) {
    f.forEach(function(h) {
      var p = h[0], d = h[1], b = p | 0, g = d | 0, y = wi(c[g * e + b]);
      p > 0 && p < e && b === p && (h[0] = Zr(p, wi(c[g * e + b - 1]), y, u)), d > 0 && d < t && g === d && (h[1] = Zr(d, wi(c[(g - 1) * e + b]), y, u));
    });
  }
  return r.contour = o, r.size = function(f) {
    if (!arguments.length) return [e, t];
    var c = Math.floor(f[0]), u = Math.floor(f[1]);
    if (!(c >= 0 && u >= 0)) throw new Error("invalid size");
    return e = c, t = u, r;
  }, r.thresholds = function(f) {
    return arguments.length ? (n = typeof f == "function" ? f : Array.isArray(f) ? Jr(Nc.call(f)) : Jr(f), r) : n;
  }, r.smooth = function(f) {
    return arguments.length ? (i = f ? l : Ic, r) : i === l;
  }, r;
}
function Dc(e) {
  return isFinite(e) ? e : NaN;
}
function se(e, t) {
  return e == null ? !1 : +e >= t;
}
function wi(e) {
  return e == null || isNaN(e = +e) ? -1 / 0 : e;
}
function Zr(e, t, n, i) {
  const r = i - t, o = n - t, s = isFinite(r) || isFinite(o) ? r / o : Math.sign(r) / Math.sign(o);
  return isNaN(s) ? e : e + s - 0.5;
}
function qn(e, t, n) {
  if (e instanceof Float32Array) return e;
  const i = new Float32Array(t * n);
  if (Wo(e))
    for (let r = 0; r < t; r++) {
      const o = e[r];
      for (let s = 0; s < n; s++) i[r * n + s] = o[s] ?? NaN;
    }
  else
    for (let r = 0; r < i.length; r++) i[r] = e[r] ?? NaN;
  return i;
}
function Wo(e) {
  return Array.isArray(e[0]) || ArrayBuffer.isView(e[0]);
}
function Vo(e) {
  const t = e.length, n = (e[t - 1] - e[0]) / (t - 1);
  return t > 3 && Math.abs(n) > 1e-9 && e[0] + 360 - e[t - 1] <= Math.abs(n) * 1.5 + 1e-6;
}
function Lc(e) {
  let t = 1 / 0, n = -1 / 0;
  const i = (r) => {
    r == null || Number.isNaN(r) || (r < t && (t = r), r > n && (n = r));
  };
  if (Wo(e))
    for (const r of e) for (const o of r) i(o);
  else
    for (let r = 0; r < e.length; r++) i(e[r]);
  return !Number.isFinite(t) || !Number.isFinite(n) ? [0, 1] : t === n ? [t - 1, n + 1] : [t, n];
}
function li(e, t, n) {
  if (t != null && n != null) return [t, n];
  const [i, r] = Lc(e);
  return [t ?? i, n ?? r];
}
function qo(e, t, n) {
  const i = e.length, r = t.length, o = qn(n, r, i), s = Vo(e), a = e[0], l = e[i - 1] - e[0], f = t[0], c = t[r - 1] - t[0], u = l / (i - 1);
  return { lons: e, lats: t, nlon: i, nlat: r, values: o, cyclic: s, sample: (p, d) => {
    let b;
    if (s)
      b = ((p - a) % 360 + 360) % 360 / u;
    else {
      const U = (p - a) / l;
      if (U < -1e-6 || U > 1 + 1e-6) return NaN;
      b = Math.max(0, Math.min(i - 1, U * (i - 1)));
    }
    const g = (d - f) / c;
    if (g < -1e-6 || g > 1 + 1e-6) return NaN;
    const y = Math.max(0, Math.min(r - 1, g * (r - 1)));
    let v = Math.floor(b), m = v + 1;
    const w = b - v;
    s ? (v %= i, m %= i) : (v = Math.min(v, i - 1), m = Math.min(m, i - 1));
    const S = Math.min(Math.floor(y), r - 1), E = Math.min(S + 1, r - 1), M = y - S, G = o[S * i + v], _ = o[S * i + m], j = o[E * i + v], N = o[E * i + m];
    return G * (1 - w) * (1 - M) + _ * w * (1 - M) + j * (1 - w) * M + N * w * M;
  } };
}
const zr = /* @__PURE__ */ new Set(["linear", "log", "symlog", "power", "sqrt"]);
function bn({ vmin: e, vmax: t, scale: n = "linear", power: i = 2, linthresh: r = 1 }) {
  if (!zr.has(n))
    throw new Error(`terraplot: unknown scale "${n}" (expected ${[...zr].join(", ")})`);
  if (n === "log" && !(e > 0 && t > 0))
    throw new Error(`terraplot: log scale needs vmin > 0 and vmax > 0, got ${e}…${t}`);
  if (n === "sqrt" && e < 0)
    throw new Error(`terraplot: sqrt scale needs vmin >= 0, got ${e}`);
  const o = {
    linear: [(c) => c, (c) => c],
    log: [Math.log10, (c) => 10 ** c],
    sqrt: [Math.sqrt, (c) => c * c],
    power: [(c) => Math.sign(c) * Math.abs(c) ** i, (c) => Math.sign(c) * Math.abs(c) ** (1 / i)],
    symlog: [
      (c) => Math.sign(c) * Math.log10(1 + Math.abs(c) / r),
      (c) => Math.sign(c) * r * (10 ** Math.abs(c) - 1)
    ]
  }, [s, a] = o[n], l = s(e), f = s(t) - l || 1;
  return {
    scale: n,
    vmin: e,
    vmax: t,
    norm: (c) => (s(c) - l) / f,
    inv: (c) => a(l + c * f)
  };
}
function fi(e, t) {
  if (Array.isArray(e)) return e;
  const n = Math.max(2, e | 0);
  if (t.scale === "linear") {
    const i = Math.min(t.vmin, t.vmax), r = Math.max(t.vmin, t.vmax);
    return Bo(i, r, Ko((r - i) / n)).filter((o) => o > i && o < r);
  }
  return Array.from({ length: n - 1 }, (i, r) => t.inv((r + 1) / n));
}
function Hc(e, t) {
  const n = fi(e, t), i = Math.min(t.vmin, t.vmax), r = Math.max(t.vmin, t.vmax);
  if (!Array.isArray(e) && t.scale === "linear") {
    const o = Ko((r - i) / Math.max(2, e | 0));
    return Bo(Math.floor(i / o + 1e-9) * o, Math.ceil(r / o - 1e-9) * o, o);
  }
  return [.../* @__PURE__ */ new Set([i, ...n.filter((o) => o > i && o < r), r])];
}
function Ko(e) {
  const t = 10 ** Math.floor(Math.log10(e));
  return t * [1, 2, 2.5, 5, 10].find((n) => n * t >= e * (1 - 1e-9));
}
function Bo(e, t, n) {
  const i = [];
  for (let r = Math.ceil(e / n - 1e-9); r <= Math.floor(t / n + 1e-9); r++)
    i.push(Number((r * n).toPrecision(12)));
  return i;
}
function hr(e, t, n) {
  return e(n > 1 ? t / (n - 1) : 0.5);
}
function Ai(e, t) {
  let n = 0, i = e.length;
  for (; n < i; ) {
    const r = n + i >> 1;
    e[r] <= t ? n = r + 1 : i = r;
  }
  return n;
}
function Jc(e, t, n, i) {
  const r = (t - 1) * i + 1, o = (n - 1) * i + 1, s = new Float32Array(r * o);
  for (let a = 0; a < r; a++) {
    const l = a / i, f = Math.min(Math.floor(l), t - 2), c = l - f;
    for (let u = 0; u < o; u++) {
      const h = u / i, p = Math.min(Math.floor(h), n - 2), d = h - p;
      s[a * o + u] = e[f * n + p] * (1 - d) * (1 - c) + e[f * n + (p + 1)] * d * (1 - c) + e[(f + 1) * n + p] * (1 - d) * c + e[(f + 1) * n + (p + 1)] * d * c;
    }
  }
  return { field: s, nlat: r, nlon: o };
}
function dr(e, t) {
  let n = e;
  const i = n[0][0] === n[n.length - 1][0] && n[0][1] === n[n.length - 1][1];
  for (let r = 0; r < t; r++) {
    const o = [], s = n.length - 1;
    for (let a = 0; a < s; a++) {
      const [l, f] = n[a], [c, u] = n[a + 1];
      o.push([0.75 * l + 0.25 * c, 0.75 * f + 0.25 * u]), o.push([0.25 * l + 0.75 * c, 0.25 * f + 0.75 * u]);
    }
    i && o.push(o[0]), n = o;
  }
  return n;
}
function pr(e, t, n, {
  levels: i = 12,
  vmin: r = null,
  vmax: o = null,
  scale: s = "linear",
  power: a = 2,
  linthresh: l = 1,
  smoothFactor: f = 4,
  chaikin: c = 2
} = {}) {
  const u = e.length, h = t.length, p = qn(n, h, u), [d, b] = li(p, r, o), g = bn({ vmin: d, vmax: b, scale: s, power: a, linthresh: l }), y = fi(i, g), v = Vo(e), m = Math.min(d, y[0] ?? d) - Math.abs(b - d) - 1, w = new Uint8Array(p.length), S = new Float32Array(p.length);
  for (let F = 0; F < p.length; F++) {
    const K = p[F];
    Number.isNaN(K) ? (w[F] = 1, S[F] = m) : S[F] = K;
  }
  let E = S, M = u;
  if (v) {
    E = new Float32Array(h * (u + 1));
    for (let F = 0; F < h; F++)
      E.set(S.subarray(F * u, (F + 1) * u), F * (u + 1)), E[F * (u + 1) + u] = S[F * u];
    M = u + 1;
  }
  let G = E, _ = M, j = h;
  f > 1 && ({ field: G, nlon: _, nlat: j } = Jc(E, h, M, f));
  const N = Oc().size([_, j]).thresholds(y)(G).map((F) => ({
    value: F.value,
    multiPolygons: F.coordinates,
    polygons: F.coordinates.flat()
  })), U = (F) => c > 0 ? dr(F, c) : F, Y = N.map((F) => ({
    value: F.value,
    multiPolygons: F.multiPolygons.map((K) => K.map(U)),
    polygons: F.polygons.map(U)
  })), Z = v ? 360 : e[u - 1] - e[0], k = t[h - 1] - t[0];
  return {
    norm: g,
    thresholds: y,
    cyclic: v,
    rings: Y,
    rawRings: N,
    nanMask: w,
    nlon: u,
    nlat: h,
    wNlon: _,
    wNlat: j,
    toLonLat: (F, K) => [
      e[0] + F / (_ - 1) * Z,
      t[0] + K / (j - 1) * k
    ]
  };
}
function Qo(e) {
  const { rawRings: t, wNlon: n, wNlat: i, toLonLat: r } = e;
  return t.map((o) => ({
    value: o.value,
    runs: o.polygons.flatMap((s) => Zc(s, n, i)).map((s) => s.map(([a, l]) => r(a, l)))
  }));
}
function Zc(e, t, n) {
  const r = (a, l) => a < 0.01 || a > l - 0.01, o = [];
  let s = [e[0]];
  for (let a = 0; a < e.length - 1; a++) {
    const [l, f] = e[a], [c, u] = e[a + 1], h = r(l, t) && r(c, t) && Math.abs(l - c) < 0.01, p = r(f, n) && r(u, n) && Math.abs(f - u) < 0.01;
    if (h || p) {
      s.length > 1 && o.push(s), s = [e[a + 1]];
      continue;
    }
    s.push(e[a + 1]);
  }
  return s.length > 1 && o.push(s), o;
}
const Ht = 1024, te = 512;
class vi {
  constructor(t, n, i, r, o) {
    const { cmap: s = "viridis", alpha: a = 0.7, levels: l = null, zorder: f = 0 } = r, c = ne(s), u = l == null ? zc(t, n, i, c, a, r) : Yc(t, n, i, c, a, r);
    this._texture = new P.CanvasTexture(u), this._texture.colorSpace = P.SRGBColorSpace;
    const h = o * (1.003 + f * 2e-3);
    this.mesh = new P.Mesh(
      new P.SphereGeometry(h, 72, 36),
      new P.MeshBasicMaterial({ map: this._texture, transparent: !0, depthWrite: !1 })
    );
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose(), this._texture.dispose();
  }
}
function Xo() {
  const e = document.createElement("canvas");
  return e.width = Ht, e.height = te, e;
}
function zc(e, t, n, i, r, { vmin: o = null, vmax: s = null, scale: a, power: l, linthresh: f }) {
  const c = qo(e, t, n), [u, h] = li(c.values, o, s), { norm: p } = bn({ vmin: u, vmax: h, scale: a, power: l, linthresh: f }), d = Yo(i), b = Math.round(Math.max(0, Math.min(1, r)) * 255), g = Xo(), y = g.getContext("2d"), v = y.createImageData(Ht, te), m = v.data;
  for (let w = 0; w < te; w++) {
    const S = 90 - (w + 0.5) / te * 180;
    for (let E = 0; E < Ht; E++) {
      const M = c.sample(-180 + (E + 0.5) / Ht * 360, S);
      if (Number.isNaN(M)) continue;
      const G = Math.round(Math.max(0, Math.min(1, p(M))) * 255) * 3, _ = (w * Ht + E) * 4;
      m[_] = d[G], m[_ + 1] = d[G + 1], m[_ + 2] = d[G + 2], m[_ + 3] = b;
    }
  }
  return y.putImageData(v, 0, 0), g;
}
function Yc(e, t, n, i, r, o) {
  const s = e.length, a = t.length, { rings: l, thresholds: f, nanMask: c, cyclic: u, toLonLat: h } = pr(e, t, n, o), p = f.length + 1, d = (w) => `rgb(${hr(i, w, p).join(",")})`, b = Math.max(t[0], t[a - 1]), g = Math.min(t[0], t[a - 1]), y = (w, S) => [(w + 180) / 360 * Ht, (90 - S) / 180 * te], v = Xo(), m = v.getContext("2d");
  if (m.globalAlpha = Math.max(0, Math.min(1, r)), m.fillStyle = d(0), u)
    m.fillRect(0, 0, Ht, te);
  else {
    const [w, S] = y(e[0], b), [E, M] = y(e[s - 1], g);
    m.fillRect(w, S, E - w, M - S);
  }
  l.forEach((w, S) => {
    m.fillStyle = d(S + 1);
    for (const E of [-Ht, 0, Ht]) {
      m.save(), m.translate(E, 0), m.beginPath();
      for (const M of w.polygons)
        M.forEach(([G, _], j) => {
          const [N, U] = y(...h(G, _));
          j === 0 ? m.moveTo(N, U) : m.lineTo(N, U);
        }), m.closePath();
      m.fill("evenodd"), m.restore();
    }
  }), m.globalAlpha = 1, m.globalCompositeOperation = "destination-out", m.beginPath();
  for (let w = 0; w < a - 1; w++)
    for (let S = 0; S < s - 1; S++) {
      if (!c[w * s + S]) continue;
      const [E, M] = y(e[S], Math.max(t[w], t[w + 1])), [G, _] = y(e[S + 1], Math.min(t[w], t[w + 1]));
      m.rect(E, M, G - E, _ - M);
    }
  return m.fill(), m.globalCompositeOperation = "source-over", u && m.drawImage(v, 0, 0, 1, te, Ht - 1, 0, 1, te), v;
}
const Yr = new ar(), Mn = new ft();
class $o extends la {
  /**
   * Constructs a new line segments geometry.
   */
  constructor() {
    super(), this.isLineSegmentsGeometry = !0, this.type = "LineSegmentsGeometry";
    const t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], n = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], i = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
    this.setIndex(i), this.setAttribute("position", new Gr(t, 3)), this.setAttribute("uv", new Gr(n, 2));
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
    const i = new Ti(n, 6, 1);
    return this.setAttribute("instanceStart", new we(i, 3, 0)), this.setAttribute("instanceEnd", new we(i, 3, 3)), this.instanceCount = this.attributes.instanceStart.count, this.computeBoundingBox(), this.computeBoundingSphere(), this;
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
    const i = new Ti(n, 6, 1);
    return this.setAttribute("instanceColorStart", new we(i, 3, 0)), this.setAttribute("instanceColorEnd", new we(i, 3, 3)), this;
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
    return this.fromWireframeGeometry(new fa(t.geometry)), this;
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
    this.boundingBox === null && (this.boundingBox = new ar());
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    t !== void 0 && n !== void 0 && (this.boundingBox.setFromBufferAttribute(t), Yr.setFromBufferAttribute(n), this.boundingBox.union(Yr));
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new Io()), this.boundingBox === null && this.computeBoundingBox();
    const t = this.attributes.instanceStart, n = this.attributes.instanceEnd;
    if (t !== void 0 && n !== void 0) {
      const i = this.boundingSphere.center;
      this.boundingBox.getCenter(i);
      let r = 0;
      for (let o = 0, s = t.count; o < s; o++)
        Mn.fromBufferAttribute(t, o), r = Math.max(r, i.distanceToSquared(Mn)), Mn.fromBufferAttribute(n, o), r = Math.max(r, i.distanceToSquared(Mn));
      this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.", this);
    }
  }
  toJSON() {
  }
}
Un.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new jt(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 }
  // todo FIX - maybe change to totalSize
};
Cn.line = {
  uniforms: Oo.merge([
    Un.common,
    Un.fog,
    Un.line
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
class ts extends ua {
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
      uniforms: Oo.clone(Cn.line.uniforms),
      vertexShader: Cn.line.vertexShader,
      fragmentShader: Cn.line.fragmentShader,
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
const Si = new mn(), Wr = new ft(), Vr = new ft(), mt = new mn(), gt = new mn(), It = new mn(), Ei = new ft(), xi = new pa(), yt = new da(), qr = new ft(), kn = new ar(), Gn = new Io(), Ot = new mn();
let Jt, de;
function Kr(e, t, n) {
  return Ot.set(0, 0, -t, 1).applyMatrix4(e.projectionMatrix), Ot.multiplyScalar(1 / Ot.w), Ot.x = de / n.width, Ot.y = de / n.height, Ot.applyMatrix4(e.projectionMatrixInverse), Ot.multiplyScalar(1 / Ot.w), Math.abs(Math.max(Ot.x, Ot.y));
}
function Wc(e, t) {
  const n = e.matrixWorld, i = e.geometry, r = i.attributes.instanceStart, o = i.attributes.instanceEnd, s = Math.min(i.instanceCount, r.count);
  for (let a = 0, l = s; a < l; a++) {
    yt.start.fromBufferAttribute(r, a), yt.end.fromBufferAttribute(o, a), yt.applyMatrix4(n);
    const f = new ft(), c = new ft();
    Jt.distanceSqToSegment(yt.start, yt.end, c, f), c.distanceTo(f) < de * 0.5 && t.push({
      point: c,
      pointOnLine: f,
      distance: Jt.origin.distanceTo(c),
      object: e,
      face: null,
      faceIndex: a,
      uv: null,
      uv1: null
    });
  }
}
function Vc(e, t, n) {
  const i = t.projectionMatrix, o = e.material.resolution, s = e.matrixWorld, a = e.geometry, l = a.attributes.instanceStart, f = a.attributes.instanceEnd, c = Math.min(a.instanceCount, l.count), u = -t.near;
  Jt.at(1, It), It.w = 1, It.applyMatrix4(t.matrixWorldInverse), It.applyMatrix4(i), It.multiplyScalar(1 / It.w), It.x *= o.x / 2, It.y *= o.y / 2, It.z = 0, Ei.copy(It), xi.multiplyMatrices(t.matrixWorldInverse, s);
  for (let h = 0, p = c; h < p; h++) {
    if (mt.fromBufferAttribute(l, h), gt.fromBufferAttribute(f, h), mt.w = 1, gt.w = 1, mt.applyMatrix4(xi), gt.applyMatrix4(xi), mt.z > u && gt.z > u)
      continue;
    if (mt.z > u) {
      const m = mt.z - gt.z, w = (mt.z - u) / m;
      mt.lerp(gt, w);
    } else if (gt.z > u) {
      const m = gt.z - mt.z, w = (gt.z - u) / m;
      gt.lerp(mt, w);
    }
    mt.applyMatrix4(i), gt.applyMatrix4(i), mt.multiplyScalar(1 / mt.w), gt.multiplyScalar(1 / gt.w), mt.x *= o.x / 2, mt.y *= o.y / 2, gt.x *= o.x / 2, gt.y *= o.y / 2, yt.start.copy(mt), yt.start.z = 0, yt.end.copy(gt), yt.end.z = 0;
    const b = yt.closestPointToPointParameter(Ei, !0);
    yt.at(b, qr);
    const g = Uo.lerp(mt.z, gt.z, b), y = g >= -1 && g <= 1, v = Ei.distanceTo(qr) < de * 0.5;
    if (y && v) {
      yt.start.fromBufferAttribute(l, h), yt.end.fromBufferAttribute(f, h), yt.start.applyMatrix4(s), yt.end.applyMatrix4(s);
      const m = new ft(), w = new ft();
      Jt.distanceSqToSegment(yt.start, yt.end, w, m), n.push({
        point: w,
        pointOnLine: m,
        distance: Jt.origin.distanceTo(w),
        object: e,
        face: null,
        faceIndex: h,
        uv: null,
        uv1: null
      });
    }
  }
}
class qc extends ha {
  /**
   * Constructs a new wide line.
   *
   * @param {LineSegmentsGeometry} [geometry] - The line geometry.
   * @param {LineMaterial} [material] - The line material.
   */
  constructor(t = new $o(), n = new ts({ color: Math.random() * 16777215 })) {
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
      Wr.fromBufferAttribute(n, s), Vr.fromBufferAttribute(i, s), r[a] = a === 0 ? 0 : r[a - 1], r[a + 1] = r[a] + Wr.distanceTo(Vr);
    const o = new Ti(r, 2, 1);
    return t.setAttribute("instanceDistanceStart", new we(o, 1, 0)), t.setAttribute("instanceDistanceEnd", new we(o, 1, 1)), this;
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
    Jt = t.ray;
    const s = this.matrixWorld, a = this.geometry, l = this.material;
    de = l.linewidth + o, a.boundingSphere === null && a.computeBoundingSphere(), Gn.copy(a.boundingSphere).applyMatrix4(s);
    let f;
    if (i)
      f = de * 0.5;
    else {
      const u = Math.max(r.near, Gn.distanceToPoint(Jt.origin));
      f = Kr(r, u, l.resolution);
    }
    if (Gn.radius += f, Jt.intersectsSphere(Gn) === !1)
      return;
    a.boundingBox === null && a.computeBoundingBox(), kn.copy(a.boundingBox).applyMatrix4(s);
    let c;
    if (i)
      c = de * 0.5;
    else {
      const u = Math.max(r.near, kn.distanceToPoint(Jt.origin));
      c = Kr(r, u, l.resolution);
    }
    kn.expandByScalar(c), Jt.intersectsBox(kn) !== !1 && (i ? Wc(this, n) : Vc(this, r, n));
  }
  onBeforeRender(t) {
    const n = this.material.uniforms;
    n && n.resolution && (t.getViewport(Si), this.material.uniforms.resolution.value.set(Si.z, Si.w));
  }
}
function Dt(e, t, n) {
  const i = (90 - e) * (Math.PI / 180), r = (t + 180) * (Math.PI / 180);
  return [
    -n * Math.sin(i) * Math.cos(r),
    n * Math.cos(i),
    n * Math.sin(i) * Math.sin(r)
  ];
}
function Ci(e, { color: t = "#ffffff", colors: n = null, linewidth: i = 1, opacity: r = 1, renderOrder: o = 0 }) {
  const s = r < 1;
  let a;
  if (i > 1) {
    const l = new $o().setPositions(e);
    n && l.setColors(n), a = new qc(l, new ts({
      color: n ? 16777215 : new P.Color(t),
      vertexColors: !!n,
      linewidth: i,
      opacity: r,
      transparent: s,
      depthWrite: !1
    })), a.computeLineDistances();
  } else {
    const l = new P.BufferGeometry();
    l.setAttribute("position", new P.Float32BufferAttribute(e, 3)), n && l.setAttribute("color", new P.Float32BufferAttribute(n, 3)), a = new P.LineSegments(l, new P.LineBasicMaterial({
      color: n ? 16777215 : new P.Color(t),
      vertexColors: !!n,
      opacity: r,
      transparent: s,
      depthWrite: !1
    }));
  }
  return a.renderOrder = o, a;
}
function Mi(e, t) {
  const n = [], i = (o) => {
    for (let s = 0; s < o.length - 1; s++) {
      const [a, l] = o[s], [f, c] = o[s + 1];
      n.push(...Dt(l, a, t), ...Dt(c, f, t));
    }
  }, r = (o) => {
    if (o)
      switch (o.type) {
        case "LineString":
          i(o.coordinates);
          break;
        case "MultiLineString":
        case "Polygon":
          o.coordinates.forEach(i);
          break;
        case "MultiPolygon":
          o.coordinates.forEach((s) => s.forEach(i));
          break;
        case "GeometryCollection":
          o.geometries.forEach(r);
          break;
      }
  };
  return e.type === "FeatureCollection" ? e.features.forEach((o) => r(o.geometry)) : e.type === "Feature" ? r(e.geometry) : r(e), n;
}
class Br {
  constructor(t, n, i, r, o) {
    const {
      levels: s = 8,
      cmap: a = null,
      color: l = "#ffffff",
      alpha: f = 0.9,
      zorder: c = 1,
      chaikin: u = 2,
      // corner-cutting passes on each line (0 = off)
      linewidth: h = 1
      // px; above 1 renders screen-space fat lines
    } = r, p = o * (1.006 + c * 1e-3), d = pr(t, n, i, { ...r, levels: s }), b = a ? ne(a) : null, g = new P.Color(l), y = [], v = [];
    for (const { value: m, runs: w } of Qo(d)) {
      if (b) {
        const [G, _, j] = b(Math.max(0, Math.min(1, d.norm.norm(m))));
        g.setRGB(G / 255, _ / 255, j / 255, P.SRGBColorSpace);
      }
      const { r: S, g: E, b: M } = g;
      for (const G of w) {
        const _ = u > 0 ? dr(G, u) : G;
        for (let j = 0; j < _.length - 1; j++) {
          const [N, U] = _[j], [Y, Z] = _[j + 1];
          !d.cyclic && Math.abs(Y - N) > 180 || (y.push(...Dt(U, N, p), ...Dt(Z, Y, p)), v.push(S, E, M, S, E, M));
        }
      }
    }
    this.mesh = Ci(y, { colors: v, linewidth: h, opacity: f });
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose();
  }
}
const hu = {
  COASTLINE: "coastlines",
  COASTLINES: "coastlines",
  BORDERS: "borders",
  LAND: "land",
  OCEAN: "ocean",
  RIVERS: "rivers",
  LAKES: "lakes",
  STATES: "states",
  CITIES: "cities"
}, nt = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson", Qr = {
  coastlines: `${nt}/ne_110m_coastline.geojson`,
  borders: `${nt}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers: `${nt}/ne_110m_rivers_lake_centerlines.geojson`,
  lakes: `${nt}/ne_110m_lakes.geojson`,
  land: `${nt}/ne_110m_land.geojson`,
  ocean: `${nt}/ne_110m_ocean.geojson`,
  states: `${nt}/ne_110m_admin_1_states_provinces_lines.geojson`,
  cities: "https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_populated_places.geojson"
}, Kc = /* @__PURE__ */ new Set(["land", "ocean", "lakes"]), Bc = {
  land: "#3b3b32",
  ocean: "#1a2a45",
  lakes: "#22406b"
}, Qc = {
  coastlines: `${nt}/ne_50m_coastline.geojson`,
  borders: `${nt}/ne_50m_admin_0_boundary_lines_land.geojson`,
  rivers: `${nt}/ne_50m_rivers_lake_centerlines.geojson`,
  lakes: `${nt}/ne_50m_lakes.geojson`,
  land: `${nt}/ne_50m_land.geojson`,
  ocean: `${nt}/ne_50m_ocean.geojson`,
  states: `${nt}/ne_50m_admin_1_states_provinces_lines.geojson`,
  cities: `${nt}/ne_50m_populated_places.geojson`
}, Xc = {
  coastlines: `${nt}/ne_10m_coastline.geojson`,
  borders: `${nt}/ne_10m_admin_0_boundary_lines_land.geojson`,
  rivers: `${nt}/ne_10m_rivers_lake_centerlines.geojson`,
  lakes: `${nt}/ne_10m_lakes.geojson`,
  land: `${nt}/ne_10m_land.geojson`,
  ocean: `${nt}/ne_10m_ocean.geojson`,
  states: `${nt}/ne_10m_admin_1_states_provinces_lines.geojson`,
  cities: `${nt}/ne_10m_populated_places.geojson`
};
function es(e, t = "110m") {
  return (t === "10m" ? Xc : t === "50m" ? Qc : Qr)[e] ?? Qr[e] ?? null;
}
function ns(e) {
  return Array.isArray(e) ? { list: e, lons: null, lats: null } : { list: e.frames, lons: e.lons, lats: e.lats };
}
function is(e, t, { interval: n = 600, loop: i = !0, labels: r = null } = {}) {
  if (!(e > 0)) throw new Error("terraplot: animate() needs at least one frame");
  let o = -1, s = null;
  const a = /* @__PURE__ */ new Set(), l = () => {
    for (const d of a) d(p);
  }, f = (d) => {
    o = Math.max(0, Math.min(e - 1, Math.round(d))), t(o), l();
  }, c = () => {
    o + 1 < e ? f(o + 1) : i ? f(0) : h();
  }, u = () => {
    s === null && (!i && o === e - 1 && f(0), s = setInterval(c, n), l());
  }, h = () => {
    s !== null && (clearInterval(s), s = null, l());
  }, p = {
    play: u,
    pause: h,
    toggle: () => s === null ? u() : h(),
    /** Pause and rewind to the first frame. */
    stop: () => {
      h(), f(0);
    },
    seek: f,
    /** Call fn(handle) on every frame change and play/pause; returns an unsubscribe. */
    subscribe(d) {
      return a.add(d), () => a.delete(d);
    },
    get frame() {
      return o;
    },
    get length() {
      return e;
    },
    get playing() {
      return s !== null;
    },
    get labels() {
      return r ?? Array.from({ length: e }, (d, b) => `Frame ${b + 1}`);
    }
  };
  return p;
}
function Xr(e, t = null) {
  if (typeof e == "function") return e;
  if (e == null) return (r) => rs(r, t);
  const n = /^(?:\.(\d+))?([fg%d])$/.exec(e);
  if (!n) throw new Error(`terraplot: unsupported format "${e}" (use '.Nf', '.Ng', 'd' or '.N%')`);
  const i = n[1] == null ? null : Number(n[1]);
  switch (n[2]) {
    case "f":
      return (r) => Se(r.toFixed(i ?? 6));
    case "g":
      return (r) => Se(String(Number(r.toPrecision(Math.max(1, i ?? 6)))));
    case "d":
      return (r) => Se(Math.round(r).toFixed(0));
    default:
      return (r) => `${Se((r * 100).toFixed(i ?? 0))}%`;
  }
}
function rs(e, t = null) {
  return t == null ? Se(String(Number(e.toFixed(2)))) : Se(e.toFixed($c(t)));
}
function $c(e) {
  var r;
  const [t, n = "0"] = Number(Math.abs(e).toPrecision(6)).toExponential().split("e"), i = ((r = t.split(".")[1]) == null ? void 0 : r.length) ?? 0;
  return Math.max(0, Math.min(6, i - Number(n)));
}
function Se(e) {
  return (/^-0(\.0*)?$/.test(e) ? e.slice(1) : e).replace(/^-/, "−");
}
function tl(e, t, n = 5) {
  if (!(t > e)) return [e];
  const i = (t - e) / Math.max(1, n - 1), r = 10 ** Math.floor(Math.log10(i)), o = i / r, s = r * (o >= Math.sqrt(50) ? 10 : o >= Math.sqrt(10) ? 5 : o >= Math.SQRT2 ? 2 : 1), a = Math.ceil(e / s - 1e-9), l = Math.floor(t / s + 1e-9), f = [];
  for (let c = a; c <= l; c++) f.push(Number((c * s).toPrecision(12)));
  return f;
}
function el(e, t) {
  const n = [];
  for (let r = Math.ceil(Math.log10(e) - 1e-9); r <= Math.floor(Math.log10(t) + 1e-9); r++)
    n.push(10 ** r);
  if (n.length >= 3) return n;
  const i = [];
  for (let r = Math.floor(Math.log10(e)); r <= Math.ceil(Math.log10(t)); r++)
    for (const o of [1, 2, 5]) {
      const s = Number((o * 10 ** r).toPrecision(12));
      s >= e * (1 - 1e-9) && s <= t * (1 + 1e-9) && i.push(s);
    }
  return i;
}
function Ui(e, t = !1) {
  return Math.abs(e) < 1e-9 ? Kn(0, t) : `${Kn(Math.abs(e), t)}${e > 0 ? "N" : "S"}`;
}
function Ii(e, t = !1) {
  const n = ((e + 180) % 360 + 360) % 360 - 180;
  return Math.abs(n) < 1e-9 || Math.abs(Math.abs(n) - 180) < 1e-9 ? Kn(Math.abs(n), t) : `${Kn(Math.abs(n), t)}${n > 0 ? "E" : "W"}`;
}
function Kn(e, t) {
  if (!t) return `${Math.round(e * 100) / 100}°`;
  const n = Math.floor(e), i = (e - n) * 60, r = Math.floor(i), o = Math.round((i - r) * 60);
  return o === 0 && r === 0 ? `${n}°` : o === 0 ? `${n}°${r}′` : `${n}°${r}′${o}″`;
}
function be(e) {
  return String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
const ht = 100, nl = {
  globeTexture: "https://unpkg.com/three-globe/example/img/earth-night.jpg",
  bumpTexture: "https://unpkg.com/three-globe/example/img/earth-topology.png",
  background: "#090912",
  autoRotate: !1,
  autoRotateSpeed: 0.5,
  minDistance: ht * 1.002,
  maxDistance: ht * 8,
  enableZoom: !0,
  zoomSpeed: 1.3
};
var st, vt, at, ct, $t, Ge, _e, je, an, Ne, Fe, cn, le, Kt, bt, Pe, fe, ln, fn, un, X, In, On, Oi, os, ss, Dn, Di, Ze;
class du {
  constructor(t, n = {}) {
    Q(this, X);
    Q(this, st);
    Q(this, vt);
    Q(this, at);
    Q(this, ct);
    Q(this, $t, []);
    // { id, type, layer }
    Q(this, Ge, []);
    Q(this, _e, []);
    Q(this, je, null);
    Q(this, an, new AbortController());
    // removes every DOM listener on dispose
    Q(this, Ne, []);
    Q(this, Fe, []);
    Q(this, cn, null);
    Q(this, le, []);
    Q(this, Kt, null);
    Q(this, bt, null);
    Q(this, Pe, null);
    Q(this, fe, null);
    Q(this, ln, null);
    Q(this, fn, null);
    Q(this, un, 0);
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i) throw new Error("terraplot: container element not found");
    $(this, fn, i), window.getComputedStyle && getComputedStyle(i).position === "static" && (i.style.position = "relative"), $(this, Kt, document.createElement("div")), Object.assign(x(this, Kt).style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      overflow: "hidden",
      zIndex: "2"
    }), i.appendChild(x(this, Kt)), $(this, bt, document.createElement("div")), x(this, bt).className = "tp-globe-tooltip", Object.assign(x(this, bt).style, {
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
    }), i.appendChild(x(this, bt));
    const r = { ...nl, ...n };
    $(this, at, new P.WebGLRenderer({ antialias: !0, alpha: !0 })), x(this, at).setPixelRatio(window.devicePixelRatio), x(this, at).setSize(i.clientWidth, i.clientHeight), i.appendChild(x(this, at).domElement), $(this, st, new P.Scene()), x(this, st).background = new P.Color(r.background), $(this, vt, new P.PerspectiveCamera(42, i.clientWidth / i.clientHeight, 0.05, 5e4)), x(this, vt).position.z = ht * 2.5, x(this, st).add(new P.AmbientLight(16777215, 0.9));
    const o = new P.DirectionalLight(16777215, 0.8);
    o.position.set(300, 200, 300), x(this, st).add(o);
    const s = new P.DirectionalLight(3718648, 0.35);
    s.position.set(-300, -200, -300), x(this, st).add(s);
    let a = r.globeTexture, l = r.bumpTexture;
    r.earthSurface === "satellite" ? (a = "https://unpkg.com/three-globe/example/img/earth-night.jpg", l = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "shaded_relief" || r.earthSurface === "stock" ? (a = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", l = "https://unpkg.com/three-globe/example/img/earth-topology.png") : r.earthSurface === "outline" || r.earthSurface === "none" ? (a = "#071126", l = "none") : r.earthSurface && (r.earthSurface.startsWith("http") || r.earthSurface.startsWith("/") || r.earthSurface.startsWith(".")) && (a = r.earthSurface);
    const f = new P.TextureLoader(), c = (b) => {
      const g = f.load(b);
      return g.colorSpace = P.SRGBColorSpace, g;
    }, u = new P.SphereGeometry(ht, 96, 48), h = {
      specular: new P.Color(2236962),
      shininess: 15
    };
    a && a.startsWith("#") ? (h.color = new P.Color(a), h.emissive = new P.Color(132882)) : a && a !== "none" ? (h.map = c(a), l && l !== "none" && (h.bumpMap = f.load(l), h.bumpScale = 0.5)) : h.color = new P.Color("#071126");
    const p = new P.MeshPhongMaterial(h);
    x(this, st).add(new P.Mesh(u, p)), $(this, ct, new ga(x(this, vt), x(this, at).domElement)), x(this, ct).autoRotate = r.autoRotate, x(this, ct).autoRotateSpeed = r.autoRotateSpeed, x(this, ct).enableDamping = !0, x(this, ct).dampingFactor = 0.05, x(this, ct).enableZoom = r.enableZoom, x(this, ct).zoomSpeed = r.zoomSpeed, x(this, ct).minDistance = r.minDistance, x(this, ct).maxDistance = r.maxDistance, $(this, Pe, new P.Raycaster()), $(this, fe, new P.Vector2());
    const { signal: d } = x(this, an);
    x(this, at).domElement.addEventListener("mousemove", (b) => it(this, X, os).call(this, b), { signal: d }), x(this, at).domElement.addEventListener("mouseleave", () => it(this, X, Dn).call(this), { signal: d }), $(this, je, new ResizeObserver(() => {
      const b = i.clientWidth, g = i.clientHeight;
      b === 0 || g === 0 || (x(this, vt).aspect = b / g, x(this, vt).updateProjectionMatrix(), x(this, at).setSize(b, g), it(this, X, In).call(this, x(this, st)));
    })), x(this, je).observe(i), it(this, X, Oi).call(this);
  }
  // ── Camera Navigation ───────────────────────────────────────────────────────
  /** Look at (lat, lng) from `altitude` globe radii, orbiting the centre. */
  setPointOfView({ lat: t = 0, lng: n = 0, altitude: i = 2.5 } = {}) {
    return x(this, vt).position.set(...Dt(t, n, ht * i)), x(this, vt).lookAt(0, 0, 0), x(this, ct).target.set(0, 0, 0), x(this, ct).update(), this;
  }
  /** Look at (lat, lon) from `altitude` globe radii, orbiting the surface point. */
  flyTo({ lat: t = 0, lon: n = 0, lng: i = n, altitude: r = 1.8 } = {}) {
    return x(this, vt).position.set(...Dt(t, i, ht * r)), x(this, ct).target.set(...Dt(t, i, ht)), x(this, ct).update(), this;
  }
  setAutoRotate(t) {
    return x(this, ct).autoRotate = t, this;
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
      label: f = null,
      altitude: c = 3e-3
    } = i, u = ht * (1 + c), h = new P.Vector3(...Dt(t, n, u)), p = new P.Vector3(...Dt(t, n, u + s)), d = new P.Group(), b = ++pi(this, un)._;
    if (r === "vertical_line" || r === "needle" || r === "pin") {
      const w = new P.BufferGeometry();
      w.setAttribute("position", new P.Float32BufferAttribute([
        h.x,
        h.y,
        h.z,
        p.x,
        p.y,
        p.z
      ], 3));
      const S = new P.LineBasicMaterial({
        color: new P.Color(o),
        linewidth: 2,
        transparent: !0,
        opacity: 0.95
      }), E = new P.LineSegments(w, S);
      d.add(E);
      const M = new P.SphereGeometry(a * 0.7, 12, 12), G = new P.MeshBasicMaterial({ color: new P.Color(o) }), _ = new P.Mesh(M, G);
      _.position.copy(p), d.add(_);
      const j = new P.SphereGeometry(a * 0.5, 10, 10), N = new P.MeshBasicMaterial({ color: new P.Color(o) }), U = new P.Mesh(j, N);
      U.position.copy(h), d.add(U);
    } else {
      const w = new P.SphereGeometry(a, 16, 16), S = new P.MeshBasicMaterial({ color: new P.Color(o) }), E = new P.Mesh(w, S);
      E.position.copy(h), d.add(E);
    }
    const g = Math.max(s, a * 4), y = new P.CylinderGeometry(0.7, 0.7, g, 8);
    y.translate(0, g / 2, 0), y.rotateX(Math.PI / 2);
    const v = new P.MeshBasicMaterial({ visible: !1 }), m = new P.Mesh(y, v);
    return m.position.copy(h), m.lookAt(p), m.userData = { id: b, lat: t, lon: n, label: f, tooltip: l, color: o, style: r }, d.renderOrder = 30, x(this, st).add(d), x(this, st).add(m), x(this, Ne).push({ id: b, group: d, hitbox: m }), x(this, Fe).push(m), f && this.text(n, t, f, { color: "#ffffff", dy: -14 }), b;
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
      tooltip: f = null,
      values: c = null,
      cmap: u = "viridis",
      vmin: h = null,
      vmax: p = null
    } = i, d = c && u ? ne(u) : null;
    let b = h, g = p;
    d && (b == null || g == null) && c && (b = Math.min(...c), g = Math.max(...c));
    const y = g - b || 1, v = Math.min(t.length, n.length);
    for (let m = 0; m < v; m++) {
      let w = o;
      if (d && c && c[m] != null) {
        const E = Math.max(0, Math.min(1, (c[m] - b) / y));
        w = `rgb(${d(E).join(",")})`;
      }
      const S = l ? l[m] : f || null;
      this.marker(n[m], t[m], { ...i, color: w, tooltip: S, style: r, height: s, size: a });
    }
    return this;
  }
  clearMarkers() {
    for (const t of x(this, Ne))
      x(this, st).remove(t.group), x(this, st).remove(t.hitbox);
    return $(this, Ne, []), $(this, Fe, []), it(this, X, Dn).call(this), this;
  }
  // ── Plot and GeoJSON Vectors ────────────────────────────────────────────────
  /**
   * Render lines or polygons on the 3D sphere from a coordinate array [[lon, lat], ...].
   */
  plot(t, n = {}) {
    const { color: i = "#38bdf8", linewidth: r = 2, opacity: o = 0.95, altitude: s = 6e-3 } = n, a = Mi(
      { type: "LineString", coordinates: t },
      ht * (1 + s)
    );
    return a.length > 0 && it(this, X, Di).call(this, a, { color: i, linewidth: r, opacity: o, renderOrder: 20 }), this;
  }
  /**
   * Render the lines and polygon outlines of any GeoJSON object on the globe.
   */
  addGeoJSON(t, n = {}) {
    const { color: i = "rgba(200,220,255,0.85)", linewidth: r = 1, opacity: o = 0.85, altitude: s = 5e-3 } = n, a = Mi(t, ht * (1 + s));
    return a.length > 0 && it(this, X, Di).call(this, a, { color: i, linewidth: r, opacity: o, renderOrder: 18 }), this;
  }
  text(t, n, i, r = {}) {
    const {
      color: o = "#e2e8f0",
      fontSize: s = 11,
      fontWeight: a = "600",
      dx: l = 0,
      dy: f = 0,
      altitude: c = 6e-3
    } = r, u = Dt(n, t, ht * (1 + c)), h = new P.Vector3(...u), p = document.createElement("div");
    return p.textContent = i, Object.assign(p.style, {
      position: "absolute",
      color: o,
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: `${s}px`,
      fontWeight: a,
      pointerEvents: "none",
      transform: `translate(calc(-50% + ${l}px), calc(-100% + ${f}px))`,
      whiteSpace: "nowrap",
      textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
      display: "none"
    }), x(this, Kt).appendChild(p), x(this, le).push({ pos3d: h, el: p, name: i }), this;
  }
  // ── Field layers ─────────────────────────────────────────────────────────────
  pcolormesh(t, n, i, r = {}) {
    return it(this, X, Ze).call(this, "pcolormesh", new vi(t, n, i, { ...r, levels: null }, ht));
  }
  contourf(t, n, i, r = {}) {
    const o = r.levels ?? 12;
    return it(this, X, Ze).call(this, "contourf", new vi(t, n, i, { ...r, levels: o }, ht));
  }
  contour(t, n, i, r = {}) {
    return it(this, X, Ze).call(this, "contour", new Br(t, n, i, r, ht));
  }
  // ── Feature lines ────────────────────────────────────────────────────────────
  /**
   * Natural Earth line work ('coastlines', 'borders', …) or city labels
   * ('cities'). Options: color, linewidth (px; above 1 draws fat lines),
   * opacity, altitude, scale ('110m' | '50m' | '10m'), url.
   */
  addFeature(t, n = {}) {
    const {
      color: i = "#ffffff",
      linewidth: r = 1,
      opacity: o = 0.85,
      altitude: s = 5e-3,
      scale: a = "110m",
      url: l = es(t, a)
    } = n;
    if (!l) throw new Error(`terraplot: unknown feature "${t}"`);
    return fetch(l).then((f) => {
      if (!f.ok) throw new Error(`HTTP ${f.status} fetching ${l}`);
      return f.json();
    }).then((f) => {
      var h, p, d;
      if (((d = (p = (h = f.features) == null ? void 0 : h[0]) == null ? void 0 : p.geometry) == null ? void 0 : d.type) === "Point") {
        for (const b of f.features) {
          const g = b.properties.NAME || b.properties.name || b.properties.NAMEASCII;
          if (!g) continue;
          const [y, v] = b.geometry.coordinates;
          this.text(y, v, g, { color: i, altitude: s });
        }
        return;
      }
      const c = Mi(f, ht * (1 + s));
      if (c.length === 0) return;
      const u = Ci(c, { color: i, linewidth: r, opacity: o, renderOrder: 15 });
      it(this, X, On).call(this, u), x(this, Ge).push(u);
    }), this;
  }
  // ── Animation ────────────────────────────────────────────────────────────────
  /**
   * Step through frames of a field — an array of { lons, lats, field }, or the
   * compact { lons, lats, frames: [{ field, coord_value }] } from
   * unpackFrames(). The animation is one layer: clear(handle.id) removes it.
   *
   * options:
   *   type          'pcolormesh' | 'contourf' | 'contour' (default 'pcolormesh')
   *   interval      ms between frames (default 600)
   *   loop          wrap around at the end (default true)
   *   autoplay      start playing at once (default true)
   *   layerOptions  passed to the layer, as for pcolormesh() etc.
   *   onFrame       callback(index, frame) after each frame is shown
   *   labels        label per frame (default: each frame's coord_value)
   *   cache         how many built frames to keep (default 64, about 2 MB
   *                 each); frames past that are rebuilt every time they show
   *
   * Returns the animation handle (see createAnimation) with its layer `id`.
   */
  animate(t, n = {}) {
    const {
      type: i = "pcolormesh",
      interval: r = 600,
      loop: o = !0,
      autoplay: s = !0,
      layerOptions: a = {},
      onFrame: l = null,
      labels: f = null,
      cache: c = 64
    } = n, { list: u, lons: h, lats: p } = ns(t), d = (E) => {
      const M = [h ?? E.lons, p ?? E.lats, E.field];
      if (i === "contour") return new Br(...M, a, ht);
      const G = i === "contourf" ? a.levels ?? 12 : null;
      return new vi(...M, { ...a, levels: G }, ht);
    }, b = new P.Group(), g = /* @__PURE__ */ new Map();
    let y = null;
    const v = (E) => {
      let M = g.get(E);
      M || (M = d(u[E]), it(this, X, In).call(this, M.mesh), g.size < c && g.set(E, M)), y && y !== M && (b.remove(y.mesh), [...g.values()].includes(y) || y.dispose()), b.add(M.mesh), y = M, l == null || l(E, u[E]);
    }, m = f ?? (u.every((E) => E.coord_value != null) ? u.map((E) => String(E.coord_value)) : null), w = is(u.length, v, { interval: r, loop: o, labels: m }), S = it(this, X, Ze).call(this, i, {
      mesh: b,
      dispose: () => {
        w.pause(), y && ![...g.values()].includes(y) && y.dispose();
        for (const E of g.values()) E.dispose();
        g.clear();
      }
    });
    return w.seek(0), s && w.play(), Object.assign(w, { id: S });
  }
  // ── Layer management ─────────────────────────────────────────────────────────
  /** Remove layers by id (as returned by the plot call) or by type. */
  clear(t) {
    return $(this, $t, x(this, $t).filter(({ id: n, type: i, layer: r }) => n !== t && i !== t ? !0 : (x(this, st).remove(r.mesh), r.dispose(), !1))), this;
  }
  /** Remove every field layer, animation, overlay, marker and label. */
  clearAll() {
    for (const { layer: t } of x(this, $t))
      x(this, st).remove(t.mesh), t.dispose();
    $(this, $t, []);
    for (const t of x(this, _e)) $r(x(this, st), t);
    return $(this, _e, []), this.clearMarkers(), x(this, Kt).replaceChildren(), $(this, le, []), this;
  }
  dispose() {
    cancelAnimationFrame(x(this, cn)), this.clearAll();
    for (const t of x(this, Ge)) $r(x(this, st), t);
    $(this, Ge, []), x(this, je).disconnect(), x(this, an).abort(), x(this, ct).dispose(), x(this, at).dispose(), x(this, at).domElement.remove(), x(this, Kt).remove(), x(this, bt).remove();
  }
  get scene() {
    return x(this, st);
  }
  get camera() {
    return x(this, vt);
  }
  get controls() {
    return x(this, ct);
  }
  get globeRadius() {
    return ht;
  }
}
st = new WeakMap(), vt = new WeakMap(), at = new WeakMap(), ct = new WeakMap(), $t = new WeakMap(), Ge = new WeakMap(), _e = new WeakMap(), je = new WeakMap(), an = new WeakMap(), Ne = new WeakMap(), Fe = new WeakMap(), cn = new WeakMap(), le = new WeakMap(), Kt = new WeakMap(), bt = new WeakMap(), Pe = new WeakMap(), fe = new WeakMap(), ln = new WeakMap(), fn = new WeakMap(), un = new WeakMap(), X = new WeakSet(), /** Fat lines (LineMaterial) measure their pixel width against the canvas size. */
In = function(t) {
  const { clientWidth: n, clientHeight: i } = x(this, fn);
  t.traverse((r) => {
    var o;
    (o = r.material) != null && o.isLineMaterial && r.material.resolution.set(n, i);
  });
}, On = function(t) {
  it(this, X, In).call(this, t), x(this, st).add(t);
}, Oi = function() {
  if ($(this, cn, requestAnimationFrame(() => it(this, X, Oi).call(this))), x(this, ct).update(), x(this, le).length > 0) {
    const t = x(this, at).domElement.clientWidth, n = x(this, at).domElement.clientHeight;
    x(this, le).forEach((i) => {
      if (i.pos3d.dot(x(this, vt).position) > 0) {
        const o = i.pos3d.clone().project(x(this, vt)), s = (o.x * 0.5 + 0.5) * t, a = (-o.y * 0.5 + 0.5) * n;
        i.el.style.left = `${s}px`, i.el.style.top = `${a}px`, i.el.style.display = "block";
      } else
        i.el.style.display = "none";
    });
  }
  x(this, at).render(x(this, st), x(this, vt));
}, // ── Mouse & Tooltip Interaction ─────────────────────────────────────────────
os = function(t) {
  const n = x(this, at).domElement.getBoundingClientRect(), i = t.clientX - n.left, r = t.clientY - n.top;
  x(this, fe).x = i / n.width * 2 - 1, x(this, fe).y = -(r / n.height) * 2 + 1, x(this, Pe).setFromCamera(x(this, fe), x(this, vt));
  const o = x(this, Pe).intersectObjects(x(this, Fe));
  if (o.length > 0) {
    const s = o[0].object, a = s.userData;
    $(this, ln, s), it(this, X, ss).call(this, i, r, a), x(this, at).domElement.style.cursor = "pointer";
  } else
    $(this, ln, null), it(this, X, Dn).call(this), x(this, at).domElement.style.cursor = "default";
}, ss = function(t, n, i) {
  if (!x(this, bt) || !i) return;
  if (typeof i.tooltip == "string")
    x(this, bt).innerHTML = i.tooltip;
  else if (typeof i.tooltip == "object" && i.tooltip !== null) {
    const c = i.tooltip, u = c.name || c.title || c.id || "Marker", h = c.agency || c.type || c.category || null;
    let p = `<div style="font-weight:800; font-size:0.88rem; margin-bottom:4px; color:#38bdf8;">${be(u)}</div>`;
    h && (p += `<span style="background:#0284c7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:0.65rem; font-weight:700; display:inline-block; margin-bottom:6px;">${be(h)}</span>`);
    for (const [d, b] of Object.entries(c)) {
      if (["name", "title", "agency", "type", "category"].includes(d)) continue;
      const g = d.replace(/_/g, " ").replace(/\b\w/g, (y) => y.toUpperCase());
      p += `<div style="display:flex; justify-content:space-between; margin-bottom:3px; gap:8px;">
          <span style="color:#94a3b8;">${be(g)}:</span>
          <span style="font-weight:700; color:#f8fafc;">${be(b)}</span>
        </div>`;
    }
    x(this, bt).innerHTML = p;
  } else i.label && (x(this, bt).innerHTML = `<div style="font-weight:700; color:#38bdf8;">${be(i.label)}</div>
        <div style="color:#94a3b8; font-size:0.7rem;">${Ui(i.lat)}, ${Ii(i.lon)}</div>`);
  const r = 280, o = 140;
  let s = t + 16, a = n + 16;
  const l = x(this, at).domElement.clientWidth, f = x(this, at).domElement.clientHeight;
  s + r > l && (s = t - r - 10), a + o > f && (a = n - o - 10), x(this, bt).style.left = `${s}px`, x(this, bt).style.top = `${a}px`, x(this, bt).style.display = "block";
}, Dn = function() {
  x(this, bt) && (x(this, bt).style.display = "none");
}, Di = function(t, n) {
  const i = Ci(t, n);
  it(this, X, On).call(this, i), x(this, _e).push(i);
}, /** Register a layer ({ mesh, dispose() }) and return its id. */
Ze = function(t, n) {
  const i = `${t}_${++pi(this, un)._}`;
  return it(this, X, On).call(this, n.mesh), x(this, $t).push({ id: i, type: t, layer: n }), i;
};
function $r(e, t) {
  e.remove(t), t.geometry.dispose(), t.material.dispose();
}
var D = 1e-6, as = 1e-12, z = Math.PI, rt = z / 2, to = z / 4, Gt = z * 2, ut = 180 / z, B = z / 180, V = Math.abs, Oe = Math.atan, Pt = Math.atan2, A = Math.cos, _n = Math.ceil, cs = Math.exp, Bn = Math.log, ki = Math.pow, R = Math.sin, Ft = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, wt = Math.sqrt, mr = Math.tan;
function ls(e) {
  return e > 1 ? 0 : e < -1 ? z : Math.acos(e);
}
function _t(e) {
  return e > 1 ? rt : e < -1 ? -rt : Math.asin(e);
}
function eo(e) {
  return (e = R(e / 2)) * e;
}
function dt() {
}
function Qn(e, t) {
  e && io.hasOwnProperty(e.type) && io[e.type](e, t);
}
var no = {
  Feature: function(e, t) {
    Qn(e.geometry, t);
  },
  FeatureCollection: function(e, t) {
    for (var n = e.features, i = -1, r = n.length; ++i < r; ) Qn(n[i].geometry, t);
  }
}, io = {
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
    Li(e.coordinates, t, 0);
  },
  MultiLineString: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) Li(n[i], t, 0);
  },
  Polygon: function(e, t) {
    ro(e.coordinates, t);
  },
  MultiPolygon: function(e, t) {
    for (var n = e.coordinates, i = -1, r = n.length; ++i < r; ) ro(n[i], t);
  },
  GeometryCollection: function(e, t) {
    for (var n = e.geometries, i = -1, r = n.length; ++i < r; ) Qn(n[i], t);
  }
};
function Li(e, t, n) {
  var i = -1, r = e.length - n, o;
  for (t.lineStart(); ++i < r; ) o = e[i], t.point(o[0], o[1], o[2]);
  t.lineEnd();
}
function ro(e, t) {
  var n = -1, i = e.length;
  for (t.polygonStart(); ++n < i; ) Li(e[n], t, 1);
  t.polygonEnd();
}
function Xt(e, t) {
  e && no.hasOwnProperty(e.type) ? no[e.type](e, t) : Qn(e, t);
}
function Hi(e) {
  return [Pt(e[1], e[0]), _t(e[2])];
}
function Ae(e) {
  var t = e[0], n = e[1], i = A(n);
  return [i * A(t), i * R(t), R(n)];
}
function jn(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Xn(e, t) {
  return [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
}
function Gi(e, t) {
  e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function Nn(e, t) {
  return [e[0] * t, e[1] * t, e[2] * t];
}
function Ji(e) {
  var t = wt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  e[0] /= t, e[1] /= t, e[2] /= t;
}
function Zi(e, t) {
  function n(i, r) {
    return i = e(i, r), t(i[0], i[1]);
  }
  return e.invert && t.invert && (n.invert = function(i, r) {
    return i = t.invert(i, r), i && e.invert(i[0], i[1]);
  }), n;
}
function zi(e, t) {
  return V(e) > z && (e -= Math.round(e / Gt) * Gt), [e, t];
}
zi.invert = zi;
function fs(e, t, n) {
  return (e %= Gt) ? t || n ? Zi(so(e), ao(t, n)) : so(e) : t || n ? ao(t, n) : zi;
}
function oo(e) {
  return function(t, n) {
    return t += e, V(t) > z && (t -= Math.round(t / Gt) * Gt), [t, n];
  };
}
function so(e) {
  var t = oo(e);
  return t.invert = oo(-e), t;
}
function ao(e, t) {
  var n = A(e), i = R(e), r = A(t), o = R(t);
  function s(a, l) {
    var f = A(l), c = A(a) * f, u = R(a) * f, h = R(l), p = h * n + c * i;
    return [
      Pt(u * r - p * o, c * n - h * i),
      _t(p * r + u * o)
    ];
  }
  return s.invert = function(a, l) {
    var f = A(l), c = A(a) * f, u = R(a) * f, h = R(l), p = h * r - u * o;
    return [
      Pt(u * r + h * o, c * n + p * i),
      _t(p * n - c * i)
    ];
  }, s;
}
function il(e) {
  e = fs(e[0] * B, e[1] * B, e.length > 2 ? e[2] * B : 0);
  function t(n) {
    return n = e(n[0] * B, n[1] * B), n[0] *= ut, n[1] *= ut, n;
  }
  return t.invert = function(n) {
    return n = e.invert(n[0] * B, n[1] * B), n[0] *= ut, n[1] *= ut, n;
  }, t;
}
function rl(e, t, n, i, r, o) {
  if (n) {
    var s = A(t), a = R(t), l = i * n;
    r == null ? (r = t + i * Gt, o = t - l / 2) : (r = co(s, r), o = co(s, o), (i > 0 ? r < o : r > o) && (r += i * Gt));
    for (var f, c = r; i > 0 ? c > o : c < o; c -= l)
      f = Hi([s, -a * A(c), -a * R(c)]), e.point(f[0], f[1]);
  }
}
function co(e, t) {
  t = Ae(t), t[0] -= e, Ji(t);
  var n = ls(-t[1]);
  return ((-t[2] < 0 ? -n : n) + Gt - D) % Gt;
}
function us() {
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
function Ln(e, t) {
  return V(e[0] - t[0]) < D && V(e[1] - t[1]) < D;
}
function Fn(e, t, n, i) {
  this.x = e, this.z = t, this.o = n, this.e = i, this.v = !1, this.n = this.p = null;
}
function hs(e, t, n, i, r) {
  var o = [], s = [], a, l;
  if (e.forEach(function(d) {
    if (!((b = d.length - 1) <= 0)) {
      var b, g = d[0], y = d[b], v;
      if (Ln(g, y)) {
        if (!g[2] && !y[2]) {
          for (r.lineStart(), a = 0; a < b; ++a) r.point((g = d[a])[0], g[1]);
          r.lineEnd();
          return;
        }
        y[0] += 2 * D;
      }
      o.push(v = new Fn(g, d, null, !0)), s.push(v.o = new Fn(g, null, v, !1)), o.push(v = new Fn(y, d, null, !1)), s.push(v.o = new Fn(y, null, v, !0));
    }
  }), !!o.length) {
    for (s.sort(t), lo(o), lo(s), a = 0, l = s.length; a < l; ++a)
      s[a].e = n = !n;
    for (var f = o[0], c, u; ; ) {
      for (var h = f, p = !0; h.v; ) if ((h = h.n) === f) return;
      c = h.z, r.lineStart();
      do {
        if (h.v = h.o.v = !0, h.e) {
          if (p)
            for (a = 0, l = c.length; a < l; ++a) r.point((u = c[a])[0], u[1]);
          else
            i(h.x, h.n.x, 1, r);
          h = h.n;
        } else {
          if (p)
            for (c = h.p.z, a = c.length - 1; a >= 0; --a) r.point((u = c[a])[0], u[1]);
          else
            i(h.x, h.p.x, -1, r);
          h = h.p;
        }
        h = h.o, c = h.z, p = !p;
      } while (!h.v);
      r.lineEnd();
    }
  }
}
function lo(e) {
  if (t = e.length) {
    for (var t, n = 0, i = e[0], r; ++n < t; )
      i.n = r = e[n], r.p = i, i = r;
    i.n = r = e[0], r.p = i;
  }
}
function _i(e) {
  return V(e[0]) <= z ? e[0] : Ft(e[0]) * ((V(e[0]) + z) % Gt - z);
}
function ol(e, t) {
  var n = _i(t), i = t[1], r = R(i), o = [R(n), -A(n), 0], s = 0, a = 0, l = new ee();
  r === 1 ? i = rt + D : r === -1 && (i = -rt - D);
  for (var f = 0, c = e.length; f < c; ++f)
    if (h = (u = e[f]).length)
      for (var u, h, p = u[h - 1], d = _i(p), b = p[1] / 2 + to, g = R(b), y = A(b), v = 0; v < h; ++v, d = w, g = E, y = M, p = m) {
        var m = u[v], w = _i(m), S = m[1] / 2 + to, E = R(S), M = A(S), G = w - d, _ = G >= 0 ? 1 : -1, j = _ * G, N = j > z, U = g * E;
        if (l.add(Pt(U * _ * R(j), y * M + U * A(j))), s += N ? G + _ * Gt : G, N ^ d >= n ^ w >= n) {
          var Y = Xn(Ae(p), Ae(m));
          Ji(Y);
          var Z = Xn(o, Y);
          Ji(Z);
          var k = (N ^ G >= 0 ? -1 : 1) * _t(Z[2]);
          (i > k || i === k && (Y[0] || Y[1])) && (a += N ^ G >= 0 ? 1 : -1);
        }
      }
  return (s < -D || s < D && l < -as) ^ a & 1;
}
function ds(e, t, n, i) {
  return function(r) {
    var o = t(r), s = us(), a = t(s), l = !1, f, c, u, h = {
      point: p,
      lineStart: b,
      lineEnd: g,
      polygonStart: function() {
        h.point = y, h.lineStart = v, h.lineEnd = m, c = [], f = [];
      },
      polygonEnd: function() {
        h.point = p, h.lineStart = b, h.lineEnd = g, c = ur(c);
        var w = ol(f, i);
        c.length ? (l || (r.polygonStart(), l = !0), hs(c, al, w, n, r)) : w && (l || (r.polygonStart(), l = !0), r.lineStart(), n(null, null, 1, r), r.lineEnd()), l && (r.polygonEnd(), l = !1), c = f = null;
      },
      sphere: function() {
        r.polygonStart(), r.lineStart(), n(null, null, 1, r), r.lineEnd(), r.polygonEnd();
      }
    };
    function p(w, S) {
      e(w, S) && r.point(w, S);
    }
    function d(w, S) {
      o.point(w, S);
    }
    function b() {
      h.point = d, o.lineStart();
    }
    function g() {
      h.point = p, o.lineEnd();
    }
    function y(w, S) {
      u.push([w, S]), a.point(w, S);
    }
    function v() {
      a.lineStart(), u = [];
    }
    function m() {
      y(u[0][0], u[0][1]), a.lineEnd();
      var w = a.clean(), S = s.result(), E, M = S.length, G, _, j;
      if (u.pop(), f.push(u), u = null, !!M) {
        if (w & 1) {
          if (_ = S[0], (G = _.length - 1) > 0) {
            for (l || (r.polygonStart(), l = !0), r.lineStart(), E = 0; E < G; ++E) r.point((j = _[E])[0], j[1]);
            r.lineEnd();
          }
          return;
        }
        M > 1 && w & 2 && S.push(S.pop().concat(S.shift())), c.push(S.filter(sl));
      }
    }
    return h;
  };
}
function sl(e) {
  return e.length > 1;
}
function al(e, t) {
  return ((e = e.x)[0] < 0 ? e[1] - rt - D : rt - e[1]) - ((t = t.x)[0] < 0 ? t[1] - rt - D : rt - t[1]);
}
const fo = ds(
  function() {
    return !0;
  },
  cl,
  fl,
  [-z, -rt]
);
function cl(e) {
  var t = NaN, n = NaN, i = NaN, r;
  return {
    lineStart: function() {
      e.lineStart(), r = 1;
    },
    point: function(o, s) {
      var a = o > 0 ? z : -z, l = V(o - t);
      V(l - z) < D ? (e.point(t, n = (n + s) / 2 > 0 ? rt : -rt), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), e.point(o, n), r = 0) : i !== a && l >= z && (V(t - i) < D && (t -= i * D), V(o - a) < D && (o -= a * D), n = ll(t, n, o, s), e.point(i, n), e.lineEnd(), e.lineStart(), e.point(a, n), r = 0), e.point(t = o, n = s), i = a;
    },
    lineEnd: function() {
      e.lineEnd(), t = n = NaN;
    },
    clean: function() {
      return 2 - r;
    }
  };
}
function ll(e, t, n, i) {
  var r, o, s = R(e - n);
  return V(s) > D ? Oe((R(t) * (o = A(i)) * R(n) - R(i) * (r = A(t)) * R(e)) / (r * o * s)) : (t + i) / 2;
}
function fl(e, t, n, i) {
  var r;
  if (e == null)
    r = n * rt, i.point(-z, r), i.point(0, r), i.point(z, r), i.point(z, 0), i.point(z, -r), i.point(0, -r), i.point(-z, -r), i.point(-z, 0), i.point(-z, r);
  else if (V(e[0] - t[0]) > D) {
    var o = e[0] < t[0] ? z : -z;
    r = n * o / 2, i.point(-o, r), i.point(0, r), i.point(o, r);
  } else
    i.point(t[0], t[1]);
}
function ul(e) {
  var t = A(e), n = 2 * B, i = t > 0, r = V(t) > D;
  function o(c, u, h, p) {
    rl(p, e, n, h, c, u);
  }
  function s(c, u) {
    return A(c) * A(u) > t;
  }
  function a(c) {
    var u, h, p, d, b;
    return {
      lineStart: function() {
        d = p = !1, b = 1;
      },
      point: function(g, y) {
        var v = [g, y], m, w = s(g, y), S = i ? w ? 0 : f(g, y) : w ? f(g + (g < 0 ? z : -z), y) : 0;
        if (!u && (d = p = w) && c.lineStart(), w !== p && (m = l(u, v), (!m || Ln(u, m) || Ln(v, m)) && (v[2] = 1)), w !== p)
          b = 0, w ? (c.lineStart(), m = l(v, u), c.point(m[0], m[1])) : (m = l(u, v), c.point(m[0], m[1], 2), c.lineEnd()), u = m;
        else if (r && u && i ^ w) {
          var E;
          !(S & h) && (E = l(v, u, !0)) && (b = 0, i ? (c.lineStart(), c.point(E[0][0], E[0][1]), c.point(E[1][0], E[1][1]), c.lineEnd()) : (c.point(E[1][0], E[1][1]), c.lineEnd(), c.lineStart(), c.point(E[0][0], E[0][1], 3)));
        }
        w && (!u || !Ln(u, v)) && c.point(v[0], v[1]), u = v, p = w, h = S;
      },
      lineEnd: function() {
        p && c.lineEnd(), u = null;
      },
      // Rejoin first and last segments if there were intersections and the first
      // and last points were visible.
      clean: function() {
        return b | (d && p) << 1;
      }
    };
  }
  function l(c, u, h) {
    var p = Ae(c), d = Ae(u), b = [1, 0, 0], g = Xn(p, d), y = jn(g, g), v = g[0], m = y - v * v;
    if (!m) return !h && c;
    var w = t * y / m, S = -t * v / m, E = Xn(b, g), M = Nn(b, w), G = Nn(g, S);
    Gi(M, G);
    var _ = E, j = jn(M, _), N = jn(_, _), U = j * j - N * (jn(M, M) - 1);
    if (!(U < 0)) {
      var Y = wt(U), Z = Nn(_, (-j - Y) / N);
      if (Gi(Z, M), Z = Hi(Z), !h) return Z;
      var k = c[0], H = u[0], F = c[1], K = u[1], ot;
      H < k && (ot = k, k = H, H = ot);
      var re = H - k, At = V(re - z) < D, oe = At || re < D;
      if (!At && K < F && (ot = F, F = K, K = ot), oe ? At ? F + K > 0 ^ Z[1] < (V(Z[0] - k) < D ? F : K) : F <= Z[1] && Z[1] <= K : re > z ^ (k <= Z[0] && Z[0] <= H)) {
        var Wt = Nn(_, (-j + Y) / N);
        return Gi(Wt, M), [Z, Hi(Wt)];
      }
    }
  }
  function f(c, u) {
    var h = i ? e : z - e, p = 0;
    return c < -h ? p |= 1 : c > h && (p |= 2), u < -h ? p |= 4 : u > h && (p |= 8), p;
  }
  return ds(s, a, o, i ? [0, -e] : [-z, e - z]);
}
function hl(e, t, n, i, r, o) {
  var s = e[0], a = e[1], l = t[0], f = t[1], c = 0, u = 1, h = l - s, p = f - a, d;
  if (d = n - s, !(!h && d > 0)) {
    if (d /= h, h < 0) {
      if (d < c) return;
      d < u && (u = d);
    } else if (h > 0) {
      if (d > u) return;
      d > c && (c = d);
    }
    if (d = r - s, !(!h && d < 0)) {
      if (d /= h, h < 0) {
        if (d > u) return;
        d > c && (c = d);
      } else if (h > 0) {
        if (d < c) return;
        d < u && (u = d);
      }
      if (d = i - a, !(!p && d > 0)) {
        if (d /= p, p < 0) {
          if (d < c) return;
          d < u && (u = d);
        } else if (p > 0) {
          if (d > u) return;
          d > c && (c = d);
        }
        if (d = o - a, !(!p && d < 0)) {
          if (d /= p, p < 0) {
            if (d > u) return;
            d > c && (c = d);
          } else if (p > 0) {
            if (d < c) return;
            d < u && (u = d);
          }
          return c > 0 && (e[0] = s + c * h, e[1] = a + c * p), u < 1 && (t[0] = s + u * h, t[1] = a + u * p), !0;
        }
      }
    }
  }
}
var ze = 1e9, Pn = -ze;
function dl(e, t, n, i) {
  function r(f, c) {
    return e <= f && f <= n && t <= c && c <= i;
  }
  function o(f, c, u, h) {
    var p = 0, d = 0;
    if (f == null || (p = s(f, u)) !== (d = s(c, u)) || l(f, c) < 0 ^ u > 0)
      do
        h.point(p === 0 || p === 3 ? e : n, p > 1 ? i : t);
      while ((p = (p + u + 4) % 4) !== d);
    else
      h.point(c[0], c[1]);
  }
  function s(f, c) {
    return V(f[0] - e) < D ? c > 0 ? 0 : 3 : V(f[0] - n) < D ? c > 0 ? 2 : 1 : V(f[1] - t) < D ? c > 0 ? 1 : 0 : c > 0 ? 3 : 2;
  }
  function a(f, c) {
    return l(f.x, c.x);
  }
  function l(f, c) {
    var u = s(f, 1), h = s(c, 1);
    return u !== h ? u - h : u === 0 ? c[1] - f[1] : u === 1 ? f[0] - c[0] : u === 2 ? f[1] - c[1] : c[0] - f[0];
  }
  return function(f) {
    var c = f, u = us(), h, p, d, b, g, y, v, m, w, S, E, M = {
      point: G,
      lineStart: U,
      lineEnd: Y,
      polygonStart: j,
      polygonEnd: N
    };
    function G(k, H) {
      r(k, H) && c.point(k, H);
    }
    function _() {
      for (var k = 0, H = 0, F = p.length; H < F; ++H)
        for (var K = p[H], ot = 1, re = K.length, At = K[0], oe, Wt, vn = At[0], ge = At[1]; ot < re; ++ot)
          oe = vn, Wt = ge, At = K[ot], vn = At[0], ge = At[1], Wt <= i ? ge > i && (vn - oe) * (i - Wt) > (ge - Wt) * (e - oe) && ++k : ge <= i && (vn - oe) * (i - Wt) < (ge - Wt) * (e - oe) && --k;
      return k;
    }
    function j() {
      c = u, h = [], p = [], E = !0;
    }
    function N() {
      var k = _(), H = E && k, F = (h = ur(h)).length;
      (H || F) && (f.polygonStart(), H && (f.lineStart(), o(null, null, 1, f), f.lineEnd()), F && hs(h, a, k, o, f), f.polygonEnd()), c = f, h = p = d = null;
    }
    function U() {
      M.point = Z, p && p.push(d = []), S = !0, w = !1, v = m = NaN;
    }
    function Y() {
      h && (Z(b, g), y && w && u.rejoin(), h.push(u.result())), M.point = G, w && c.lineEnd();
    }
    function Z(k, H) {
      var F = r(k, H);
      if (p && d.push([k, H]), S)
        b = k, g = H, y = F, S = !1, F && (c.lineStart(), c.point(k, H));
      else if (F && w) c.point(k, H);
      else {
        var K = [v = Math.max(Pn, Math.min(ze, v)), m = Math.max(Pn, Math.min(ze, m))], ot = [k = Math.max(Pn, Math.min(ze, k)), H = Math.max(Pn, Math.min(ze, H))];
        hl(K, ot, e, t, n, i) ? (w || (c.lineStart(), c.point(K[0], K[1])), c.point(ot[0], ot[1]), F || c.lineEnd(), E = !1) : F && (c.lineStart(), c.point(k, H), E = !1);
      }
      v = k, m = H, w = F;
    }
    return M;
  };
}
var Yi, Wi, Hn, Jn, Ce = {
  sphere: dt,
  point: dt,
  lineStart: pl,
  lineEnd: dt,
  polygonStart: dt,
  polygonEnd: dt
};
function pl() {
  Ce.point = gl, Ce.lineEnd = ml;
}
function ml() {
  Ce.point = Ce.lineEnd = dt;
}
function gl(e, t) {
  e *= B, t *= B, Wi = e, Hn = R(t), Jn = A(t), Ce.point = bl;
}
function bl(e, t) {
  e *= B, t *= B;
  var n = R(t), i = A(t), r = V(e - Wi), o = A(r), s = R(r), a = i * s, l = Jn * n - Hn * i * o, f = Hn * n + Jn * i * o;
  Yi.add(Pt(wt(a * a + l * l), f)), Wi = e, Hn = n, Jn = i;
}
function yl(e) {
  return Yi = new ee(), Xt(e, Ce), +Yi;
}
var Vi = [null, null], wl = { type: "LineString", coordinates: Vi };
function vl(e, t) {
  return Vi[0] = e, Vi[1] = t, yl(wl);
}
function uo(e, t, n) {
  var i = ve(e, t - D, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [r, o];
    });
  };
}
function ho(e, t, n) {
  var i = ve(e, t - D, n).concat(t);
  return function(r) {
    return i.map(function(o) {
      return [o, r];
    });
  };
}
function po() {
  var e, t, n, i, r, o, s, a, l = 10, f = l, c = 90, u = 360, h, p, d, b, g = 2.5;
  function y() {
    return { type: "MultiLineString", coordinates: v() };
  }
  function v() {
    return ve(_n(i / c) * c, n, c).map(d).concat(ve(_n(a / u) * u, s, u).map(b)).concat(ve(_n(t / l) * l, e, l).filter(function(m) {
      return V(m % c) > D;
    }).map(h)).concat(ve(_n(o / f) * f, r, f).filter(function(m) {
      return V(m % u) > D;
    }).map(p));
  }
  return y.lines = function() {
    return v().map(function(m) {
      return { type: "LineString", coordinates: m };
    });
  }, y.outline = function() {
    return {
      type: "Polygon",
      coordinates: [
        d(i).concat(
          b(s).slice(1),
          d(n).reverse().slice(1),
          b(a).reverse().slice(1)
        )
      ]
    };
  }, y.extent = function(m) {
    return arguments.length ? y.extentMajor(m).extentMinor(m) : y.extentMinor();
  }, y.extentMajor = function(m) {
    return arguments.length ? (i = +m[0][0], n = +m[1][0], a = +m[0][1], s = +m[1][1], i > n && (m = i, i = n, n = m), a > s && (m = a, a = s, s = m), y.precision(g)) : [[i, a], [n, s]];
  }, y.extentMinor = function(m) {
    return arguments.length ? (t = +m[0][0], e = +m[1][0], o = +m[0][1], r = +m[1][1], t > e && (m = t, t = e, e = m), o > r && (m = o, o = r, r = m), y.precision(g)) : [[t, o], [e, r]];
  }, y.step = function(m) {
    return arguments.length ? y.stepMajor(m).stepMinor(m) : y.stepMinor();
  }, y.stepMajor = function(m) {
    return arguments.length ? (c = +m[0], u = +m[1], y) : [c, u];
  }, y.stepMinor = function(m) {
    return arguments.length ? (l = +m[0], f = +m[1], y) : [l, f];
  }, y.precision = function(m) {
    return arguments.length ? (g = +m, h = uo(o, r, 90), p = ho(t, e, g), d = uo(a, s, 90), b = ho(i, n, g), y) : g;
  }, y.extentMajor([[-180, -90 + D], [180, 90 - D]]).extentMinor([[-180, -80 - D], [180, 80 + D]]);
}
function Sl(e, t) {
  var n = e[0] * B, i = e[1] * B, r = t[0] * B, o = t[1] * B, s = A(i), a = R(i), l = A(o), f = R(o), c = s * A(n), u = s * R(n), h = l * A(r), p = l * R(r), d = 2 * _t(wt(eo(o - i) + s * l * eo(r - n))), b = R(d), g = d ? function(y) {
    var v = R(y *= d) / b, m = R(d - y) / b, w = m * c + v * h, S = m * u + v * p, E = m * a + v * f;
    return [
      Pt(S, w) * ut,
      Pt(E, wt(w * w + S * S)) * ut
    ];
  } : function() {
    return [n * ut, i * ut];
  };
  return g.distance = d, g;
}
const qi = (e) => e;
var ji = new ee(), Ki = new ee(), ps, ms, Bi, Qi, Qt = {
  point: dt,
  lineStart: dt,
  lineEnd: dt,
  polygonStart: function() {
    Qt.lineStart = El, Qt.lineEnd = Ml;
  },
  polygonEnd: function() {
    Qt.lineStart = Qt.lineEnd = Qt.point = dt, ji.add(V(Ki)), Ki = new ee();
  },
  result: function() {
    var e = ji / 2;
    return ji = new ee(), e;
  }
};
function El() {
  Qt.point = xl;
}
function xl(e, t) {
  Qt.point = gs, ps = Bi = e, ms = Qi = t;
}
function gs(e, t) {
  Ki.add(Qi * e - Bi * t), Bi = e, Qi = t;
}
function Ml() {
  gs(ps, ms);
}
var Ue = 1 / 0, $n = Ue, rn = -Ue, ti = rn, ei = {
  point: kl,
  lineStart: dt,
  lineEnd: dt,
  polygonStart: dt,
  polygonEnd: dt,
  result: function() {
    var e = [[Ue, $n], [rn, ti]];
    return rn = ti = -($n = Ue = 1 / 0), e;
  }
};
function kl(e, t) {
  e < Ue && (Ue = e), e > rn && (rn = e), t < $n && ($n = t), t > ti && (ti = t);
}
var Xi = 0, $i = 0, Ye = 0, ni = 0, ii = 0, Ee = 0, tr = 0, er = 0, We = 0, bs, ys, Zt, zt, Nt = {
  point: pe,
  lineStart: mo,
  lineEnd: go,
  polygonStart: function() {
    Nt.lineStart = jl, Nt.lineEnd = Nl;
  },
  polygonEnd: function() {
    Nt.point = pe, Nt.lineStart = mo, Nt.lineEnd = go;
  },
  result: function() {
    var e = We ? [tr / We, er / We] : Ee ? [ni / Ee, ii / Ee] : Ye ? [Xi / Ye, $i / Ye] : [NaN, NaN];
    return Xi = $i = Ye = ni = ii = Ee = tr = er = We = 0, e;
  }
};
function pe(e, t) {
  Xi += e, $i += t, ++Ye;
}
function mo() {
  Nt.point = Gl;
}
function Gl(e, t) {
  Nt.point = _l, pe(Zt = e, zt = t);
}
function _l(e, t) {
  var n = e - Zt, i = t - zt, r = wt(n * n + i * i);
  ni += r * (Zt + e) / 2, ii += r * (zt + t) / 2, Ee += r, pe(Zt = e, zt = t);
}
function go() {
  Nt.point = pe;
}
function jl() {
  Nt.point = Fl;
}
function Nl() {
  ws(bs, ys);
}
function Fl(e, t) {
  Nt.point = ws, pe(bs = Zt = e, ys = zt = t);
}
function ws(e, t) {
  var n = e - Zt, i = t - zt, r = wt(n * n + i * i);
  ni += r * (Zt + e) / 2, ii += r * (zt + t) / 2, Ee += r, r = zt * e - Zt * t, tr += r * (Zt + e), er += r * (zt + t), We += r * 3, pe(Zt = e, zt = t);
}
function vs(e) {
  this._context = e;
}
vs.prototype = {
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
        this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, Gt);
        break;
      }
    }
  },
  result: dt
};
var nr = new ee(), Ni, Ss, Es, Ve, qe, on = {
  point: dt,
  lineStart: function() {
    on.point = Pl;
  },
  lineEnd: function() {
    Ni && xs(Ss, Es), on.point = dt;
  },
  polygonStart: function() {
    Ni = !0;
  },
  polygonEnd: function() {
    Ni = null;
  },
  result: function() {
    var e = +nr;
    return nr = new ee(), e;
  }
};
function Pl(e, t) {
  on.point = xs, Ss = Ve = e, Es = qe = t;
}
function xs(e, t) {
  Ve -= e, qe -= t, nr.add(wt(Ve * Ve + qe * qe)), Ve = e, qe = t;
}
let bo, ri, yo, wo;
class vo {
  constructor(t) {
    this._append = t == null ? Ms : Rl(t), this._radius = 4.5, this._ = "";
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
        if (this._append`M${t},${n}`, this._radius !== yo || this._append !== ri) {
          const i = this._radius, r = this._;
          this._ = "", this._append`m0,${i}a${i},${i} 0 1,1 0,${-2 * i}a${i},${i} 0 1,1 0,${2 * i}z`, yo = i, ri = this._append, wo = this._, this._ = r;
        }
        this._ += wo;
        break;
      }
    }
  }
  result() {
    const t = this._;
    return this._ = "", t.length ? t : null;
  }
}
function Ms(e) {
  let t = 1;
  this._ += e[0];
  for (const n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function Rl(e) {
  const t = Math.floor(e);
  if (!(t >= 0)) throw new RangeError(`invalid digits: ${e}`);
  if (t > 15) return Ms;
  if (t !== bo) {
    const n = 10 ** t;
    bo = t, ri = function(r) {
      let o = 1;
      this._ += r[0];
      for (const s = r.length; o < s; ++o)
        this._ += Math.round(arguments[o] * n) / n + r[o];
    };
  }
  return ri;
}
function Rn(e, t) {
  let n = 3, i = 4.5, r, o;
  function s(a) {
    return a && (typeof i == "function" && o.pointRadius(+i.apply(this, arguments)), Xt(a, r(o))), o.result();
  }
  return s.area = function(a) {
    return Xt(a, r(Qt)), Qt.result();
  }, s.measure = function(a) {
    return Xt(a, r(on)), on.result();
  }, s.bounds = function(a) {
    return Xt(a, r(ei)), ei.result();
  }, s.centroid = function(a) {
    return Xt(a, r(Nt)), Nt.result();
  }, s.projection = function(a) {
    return arguments.length ? (r = a == null ? (e = null, qi) : (e = a).stream, s) : e;
  }, s.context = function(a) {
    return arguments.length ? (o = a == null ? (t = null, new vo(n)) : new vs(t = a), typeof i != "function" && o.pointRadius(i), s) : t;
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
    return t === null && (o = new vo(n)), s;
  }, s.projection(e).digits(n).context(t);
}
function gr(e) {
  return function(t) {
    var n = new ir();
    for (var i in e) n[i] = e[i];
    return n.stream = t, n;
  };
}
function ir() {
}
ir.prototype = {
  constructor: ir,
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
function br(e, t, n) {
  var i = e.clipExtent && e.clipExtent();
  return e.scale(150).translate([0, 0]), i != null && e.clipExtent(null), Xt(n, e.stream(ei)), t(ei.result()), i != null && e.clipExtent(i), e;
}
function ks(e, t, n) {
  return br(e, function(i) {
    var r = t[1][0] - t[0][0], o = t[1][1] - t[0][1], s = Math.min(r / (i[1][0] - i[0][0]), o / (i[1][1] - i[0][1])), a = +t[0][0] + (r - s * (i[1][0] + i[0][0])) / 2, l = +t[0][1] + (o - s * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * s).translate([a, l]);
  }, n);
}
function Tl(e, t, n) {
  return ks(e, [[0, 0], t], n);
}
function Al(e, t, n) {
  return br(e, function(i) {
    var r = +t, o = r / (i[1][0] - i[0][0]), s = (r - o * (i[1][0] + i[0][0])) / 2, a = -o * i[0][1];
    e.scale(150 * o).translate([s, a]);
  }, n);
}
function Cl(e, t, n) {
  return br(e, function(i) {
    var r = +t, o = r / (i[1][1] - i[0][1]), s = -o * i[0][0], a = (r - o * (i[1][1] + i[0][1])) / 2;
    e.scale(150 * o).translate([s, a]);
  }, n);
}
var So = 16, Ul = A(30 * B);
function Eo(e, t) {
  return +t ? Ol(e, t) : Il(e);
}
function Il(e) {
  return gr({
    point: function(t, n) {
      t = e(t, n), this.stream.point(t[0], t[1]);
    }
  });
}
function Ol(e, t) {
  function n(i, r, o, s, a, l, f, c, u, h, p, d, b, g) {
    var y = f - i, v = c - r, m = y * y + v * v;
    if (m > 4 * t && b--) {
      var w = s + h, S = a + p, E = l + d, M = wt(w * w + S * S + E * E), G = _t(E /= M), _ = V(V(E) - 1) < D || V(o - u) < D ? (o + u) / 2 : Pt(S, w), j = e(_, G), N = j[0], U = j[1], Y = N - i, Z = U - r, k = v * Y - y * Z;
      (k * k / m > t || V((y * Y + v * Z) / m - 0.5) > 0.3 || s * h + a * p + l * d < Ul) && (n(i, r, o, s, a, l, N, U, _, w /= M, S /= M, E, b, g), g.point(N, U), n(N, U, _, w, S, E, f, c, u, h, p, d, b, g));
    }
  }
  return function(i) {
    var r, o, s, a, l, f, c, u, h, p, d, b, g = {
      point: y,
      lineStart: v,
      lineEnd: w,
      polygonStart: function() {
        i.polygonStart(), g.lineStart = S;
      },
      polygonEnd: function() {
        i.polygonEnd(), g.lineStart = v;
      }
    };
    function y(G, _) {
      G = e(G, _), i.point(G[0], G[1]);
    }
    function v() {
      u = NaN, g.point = m, i.lineStart();
    }
    function m(G, _) {
      var j = Ae([G, _]), N = e(G, _);
      n(u, h, c, p, d, b, u = N[0], h = N[1], c = G, p = j[0], d = j[1], b = j[2], So, i), i.point(u, h);
    }
    function w() {
      g.point = y, i.lineEnd();
    }
    function S() {
      v(), g.point = E, g.lineEnd = M;
    }
    function E(G, _) {
      m(r = G, _), o = u, s = h, a = p, l = d, f = b, g.point = m;
    }
    function M() {
      n(u, h, c, p, d, b, o, s, r, a, l, f, So, i), g.lineEnd = w, w();
    }
    return g;
  };
}
var Dl = gr({
  point: function(e, t) {
    this.stream.point(e * B, t * B);
  }
});
function Ll(e) {
  return gr({
    point: function(t, n) {
      var i = e(t, n);
      return this.stream.point(i[0], i[1]);
    }
  });
}
function Hl(e, t, n, i, r) {
  function o(s, a) {
    return s *= i, a *= r, [t + e * s, n - e * a];
  }
  return o.invert = function(s, a) {
    return [(s - t) / e * i, (n - a) / e * r];
  }, o;
}
function xo(e, t, n, i, r, o) {
  if (!o) return Hl(e, t, n, i, r);
  var s = A(o), a = R(o), l = s * e, f = a * e, c = s / e, u = a / e, h = (a * n - s * t) / e, p = (a * t + s * n) / e;
  function d(b, g) {
    return b *= i, g *= r, [l * b - f * g + t, n - f * b - l * g];
  }
  return d.invert = function(b, g) {
    return [i * (c * b - u * g + h), r * (p - u * b - c * g)];
  }, d;
}
function et(e) {
  return De(function() {
    return e;
  })();
}
function De(e) {
  var t, n = 150, i = 480, r = 250, o = 0, s = 0, a = 0, l = 0, f = 0, c, u = 0, h = 1, p = 1, d = null, b = fo, g = null, y, v, m, w = qi, S = 0.5, E, M, G, _, j;
  function N(k) {
    return G(k[0] * B, k[1] * B);
  }
  function U(k) {
    return k = G.invert(k[0], k[1]), k && [k[0] * ut, k[1] * ut];
  }
  N.stream = function(k) {
    return _ && j === k ? _ : _ = Dl(Ll(c)(b(E(w(j = k)))));
  }, N.preclip = function(k) {
    return arguments.length ? (b = k, d = void 0, Z()) : b;
  }, N.postclip = function(k) {
    return arguments.length ? (w = k, g = y = v = m = null, Z()) : w;
  }, N.clipAngle = function(k) {
    return arguments.length ? (b = +k ? ul(d = k * B) : (d = null, fo), Z()) : d * ut;
  }, N.clipExtent = function(k) {
    return arguments.length ? (w = k == null ? (g = y = v = m = null, qi) : dl(g = +k[0][0], y = +k[0][1], v = +k[1][0], m = +k[1][1]), Z()) : g == null ? null : [[g, y], [v, m]];
  }, N.scale = function(k) {
    return arguments.length ? (n = +k, Y()) : n;
  }, N.translate = function(k) {
    return arguments.length ? (i = +k[0], r = +k[1], Y()) : [i, r];
  }, N.center = function(k) {
    return arguments.length ? (o = k[0] % 360 * B, s = k[1] % 360 * B, Y()) : [o * ut, s * ut];
  }, N.rotate = function(k) {
    return arguments.length ? (a = k[0] % 360 * B, l = k[1] % 360 * B, f = k.length > 2 ? k[2] % 360 * B : 0, Y()) : [a * ut, l * ut, f * ut];
  }, N.angle = function(k) {
    return arguments.length ? (u = k % 360 * B, Y()) : u * ut;
  }, N.reflectX = function(k) {
    return arguments.length ? (h = k ? -1 : 1, Y()) : h < 0;
  }, N.reflectY = function(k) {
    return arguments.length ? (p = k ? -1 : 1, Y()) : p < 0;
  }, N.precision = function(k) {
    return arguments.length ? (E = Eo(M, S = k * k), Z()) : wt(S);
  }, N.fitExtent = function(k, H) {
    return ks(N, k, H);
  }, N.fitSize = function(k, H) {
    return Tl(N, k, H);
  }, N.fitWidth = function(k, H) {
    return Al(N, k, H);
  }, N.fitHeight = function(k, H) {
    return Cl(N, k, H);
  };
  function Y() {
    var k = xo(n, 0, 0, h, p, u).apply(null, t(o, s)), H = xo(n, i - k[0], r - k[1], h, p, u);
    return c = fs(a, l, f), M = Zi(t, H), G = Zi(c, M), E = Eo(M, S), Z();
  }
  function Z() {
    return _ = j = null, N;
  }
  return function() {
    return t = e.apply(this, arguments), N.invert = t.invert && U, Y();
  };
}
function yr(e) {
  var t = 0, n = z / 3, i = De(e), r = i(t, n);
  return r.parallels = function(o) {
    return arguments.length ? i(t = o[0] * B, n = o[1] * B) : [t * ut, n * ut];
  }, r;
}
function Jl(e) {
  var t = A(e);
  function n(i, r) {
    return [i * t, R(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, _t(r * t)];
  }, n;
}
function Zl(e, t) {
  var n = R(e), i = (n + R(t)) / 2;
  if (V(i) < D) return Jl(e);
  var r = 1 + n * (2 * i - n), o = wt(r) / i;
  function s(a, l) {
    var f = wt(r - 2 * i * R(l)) / i;
    return [f * R(a *= i), o - f * A(a)];
  }
  return s.invert = function(a, l) {
    var f = o - l, c = Pt(a, V(f)) * Ft(f);
    return f * i < 0 && (c -= z * Ft(a) * Ft(f)), [c / i, _t((r - (a * a + f * f) * i * i) / (2 * i))];
  }, s;
}
function Fi() {
  return yr(Zl).scale(155.424).center([0, 33.6442]);
}
function Gs(e) {
  return function(t, n) {
    var i = A(t), r = A(n), o = e(i * r);
    return o === 1 / 0 ? [2, 0] : [
      o * r * R(t),
      o * R(n)
    ];
  };
}
function yn(e) {
  return function(t, n) {
    var i = wt(t * t + n * n), r = e(i), o = R(r), s = A(r);
    return [
      Pt(t * o, i * s),
      _t(i && n * o / i)
    ];
  };
}
var Ke = Gs(function(e) {
  return wt(2 / (1 + e));
});
Ke.invert = yn(function(e) {
  return 2 * _t(e / 2);
});
function Pi() {
  return et(Ke).scale(124.75).clipAngle(180 - 1e-3);
}
var _s = Gs(function(e) {
  return (e = ls(e)) && e / R(e);
});
_s.invert = yn(function(e) {
  return e;
});
function zl() {
  return et(_s).scale(79.4188).clipAngle(180 - 1e-3);
}
function ui(e, t) {
  return [e, Bn(mr((rt + t) / 2))];
}
ui.invert = function(e, t) {
  return [e, 2 * Oe(cs(t)) - rt];
};
function Yl() {
  return js(ui).scale(961 / Gt);
}
function js(e) {
  var t = et(e), n = t.center, i = t.scale, r = t.translate, o = t.clipExtent, s = null, a, l, f;
  t.scale = function(u) {
    return arguments.length ? (i(u), c()) : i();
  }, t.translate = function(u) {
    return arguments.length ? (r(u), c()) : r();
  }, t.center = function(u) {
    return arguments.length ? (n(u), c()) : n();
  }, t.clipExtent = function(u) {
    return arguments.length ? (u == null ? s = a = l = f = null : (s = +u[0][0], a = +u[0][1], l = +u[1][0], f = +u[1][1]), c()) : s == null ? null : [[s, a], [l, f]];
  };
  function c() {
    var u = z * i(), h = t(il(t.rotate()).invert([0, 0]));
    return o(s == null ? [[h[0] - u, h[1] - u], [h[0] + u, h[1] + u]] : e === ui ? [[Math.max(h[0] - u, s), a], [Math.min(h[0] + u, l), f]] : [[s, Math.max(h[1] - u, a)], [l, Math.min(h[1] + u, f)]]);
  }
  return c();
}
function Tn(e) {
  return mr((rt + e) / 2);
}
function Wl(e, t) {
  var n = A(e), i = e === t ? R(e) : Bn(n / A(t)) / Bn(Tn(t) / Tn(e)), r = n * ki(Tn(e), i) / i;
  if (!i) return ui;
  function o(s, a) {
    r > 0 ? a < -rt + D && (a = -rt + D) : a > rt - D && (a = rt - D);
    var l = r / ki(Tn(a), i);
    return [l * R(i * s), r - l * A(i * s)];
  }
  return o.invert = function(s, a) {
    var l = r - a, f = Ft(i) * wt(s * s + l * l), c = Pt(s, V(l)) * Ft(l);
    return l * i < 0 && (c -= z * Ft(s) * Ft(l)), [c / i, 2 * Oe(ki(r / f, 1 / i)) - rt];
  }, o;
}
function Mo() {
  return yr(Wl).scale(109.5).parallels([30, 30]);
}
function oi(e, t) {
  return [e, t];
}
oi.invert = oi;
function ko() {
  return et(oi).scale(152.63);
}
function Vl(e, t) {
  var n = A(e), i = e === t ? R(e) : (n - A(t)) / (t - e), r = n / i + e;
  if (V(i) < D) return oi;
  function o(s, a) {
    var l = r - a, f = i * s;
    return [l * R(f), r - l * A(f)];
  }
  return o.invert = function(s, a) {
    var l = r - a, f = Pt(s, V(l)) * Ft(l);
    return l * i < 0 && (f -= z * Ft(s) * Ft(l)), [f / i, r - Ft(i) * wt(s * s + l * l)];
  }, o;
}
function Go() {
  return yr(Vl).scale(131.154).center([0, 13.9389]);
}
var Be = 1.340264, Qe = -0.081106, Xe = 893e-6, $e = 3796e-6, si = wt(3) / 2, ql = 12;
function Ns(e, t) {
  var n = _t(si * R(t)), i = n * n, r = i * i * i;
  return [
    e * A(n) / (si * (Be + 3 * Qe * i + r * (7 * Xe + 9 * $e * i))),
    n * (Be + Qe * i + r * (Xe + $e * i))
  ];
}
Ns.invert = function(e, t) {
  for (var n = t, i = n * n, r = i * i * i, o = 0, s, a, l; o < ql && (a = n * (Be + Qe * i + r * (Xe + $e * i)) - t, l = Be + 3 * Qe * i + r * (7 * Xe + 9 * $e * i), n -= s = a / l, i = n * n, r = i * i * i, !(V(s) < as)); ++o)
    ;
  return [
    si * e * (Be + 3 * Qe * i + r * (7 * Xe + 9 * $e * i)) / A(n),
    _t(R(n) / si)
  ];
};
function Kl() {
  return et(Ns).scale(177.158);
}
function Fs(e, t) {
  var n = A(t), i = A(e) * n;
  return [n * R(e) / i, R(t) / i];
}
Fs.invert = yn(Oe);
function Bl() {
  return et(Fs).scale(144.049).clipAngle(60);
}
function Ps(e, t) {
  var n = t * t, i = n * n;
  return [
    e * (0.8707 - 0.131979 * n + i * (-0.013791 + i * (3971e-6 * n - 1529e-6 * i))),
    t * (1.007226 + n * (0.015085 + i * (-0.044475 + 0.028874 * n - 5916e-6 * i)))
  ];
}
Ps.invert = function(e, t) {
  var n = t, i = 25, r;
  do {
    var o = n * n, s = o * o;
    n -= r = (n * (1.007226 + o * (0.015085 + s * (-0.044475 + 0.028874 * o - 5916e-6 * s))) - t) / (1.007226 + o * (0.015085 * 3 + s * (-0.044475 * 7 + 0.028874 * 9 * o - 5916e-6 * 11 * s)));
  } while (V(r) > D && --i > 0);
  return [
    e / (0.8707 + (o = n * n) * (-0.131979 + o * (-0.013791 + o * o * o * (3971e-6 - 1529e-6 * o)))),
    n
  ];
};
function _o() {
  return et(Ps).scale(175.295);
}
function Rs(e, t) {
  return [A(t) * R(e), R(t)];
}
Rs.invert = yn(_t);
function Ql() {
  return et(Rs).scale(249.5).clipAngle(90 + D);
}
function Ts(e, t) {
  var n = A(t), i = 1 + A(e) * n;
  return [n * R(e) / i, R(t) / i];
}
Ts.invert = yn(function(e) {
  return 2 * Oe(e);
});
function Xl() {
  return et(Ts).scale(250).clipAngle(142);
}
function As(e, t) {
  return [Bn(mr((rt + t) / 2)), -e];
}
As.invert = function(e, t) {
  return [-t, 2 * Oe(cs(e)) - rt];
};
function $l() {
  var e = js(As), t = e.center, n = e.rotate;
  return e.center = function(i) {
    return arguments.length ? t([-i[1], i[0]]) : (i = t(), [i[1], -i[0]]);
  }, e.rotate = function(i) {
    return arguments.length ? n([i[0], i[1], i.length > 2 ? i[2] + 90 : 90]) : (i = n(), [i[0], i[1], i[2] - 90]);
  }, n([0, 0, 90]).scale(159.155);
}
var C = Math.abs, wr = Math.atan, vr = Math.atan2, L = Math.cos, tf = Math.exp, rr = Math.floor, ef = Math.log, nf = Math.max, ae = Math.min, jo = Math.pow, Ut = Math.sign || function(e) {
  return e > 0 ? 1 : e < 0 ? -1 : 0;
}, J = Math.sin, me = Math.tan, W = 1e-6, Sr = 1e-12, T = Math.PI, St = T / 2, sn = T / 4, ke = q(2), Lt = 180 / T, qt = T / 180;
function rf(e) {
  return e ? e / Math.sin(e) : 1;
}
function Rt(e) {
  return e > 1 ? St : e < -1 ? -St : Math.asin(e);
}
function Le(e) {
  return e > 1 ? 0 : e < -1 ? T : Math.acos(e);
}
function q(e) {
  return e > 0 ? Math.sqrt(e) : 0;
}
function Er(e, t) {
  var n = L(t), i = rf(Le(n * L(e /= 2)));
  return [2 * n * J(e) * i, J(t) * i];
}
Er.invert = function(e, t) {
  if (!(e * e + 4 * t * t > T * T + W)) {
    var n = e, i = t, r = 25;
    do {
      var o = J(n), s = J(n / 2), a = L(n / 2), l = J(i), f = L(i), c = J(2 * i), u = l * l, h = f * f, p = s * s, d = 1 - h * a * a, b = d ? Le(f * a) * q(g = 1 / d) : g = 0, g, y = 2 * b * f * s - e, v = b * l - t, m = g * (h * p + b * f * a * u), w = g * (0.5 * o * c - b * 2 * l * s), S = g * 0.25 * (c * s - b * l * h * o), E = g * (u * a + b * p * f), M = w * S - E * m;
      if (!M) break;
      var G = (v * w - y * E) / M, _ = (y * S - v * m) / M;
      n -= G, i -= _;
    } while ((C(G) > W || C(_) > W) && --r > 0);
    return [n, i];
  }
};
function of() {
  return et(Er).scale(152.63);
}
function sf(e, t) {
  if (arguments.length < 2 && (t = e), t === 1) return Ke;
  if (t === 1 / 0) return Cs;
  function n(i, r) {
    var o = Ke(i / t, r);
    return o[0] *= e, o;
  }
  return n.invert = function(i, r) {
    var o = Ke.invert(i / e, r);
    return o[0] *= t, o;
  }, n;
}
function Cs(e, t) {
  return [
    e * L(t) / L(t /= 2),
    2 * J(t)
  ];
}
Cs.invert = function(e, t) {
  var n = 2 * Rt(t / 2);
  return [
    e * L(n / 2) / L(n),
    n
  ];
};
function af() {
  var e = 2, t = De(sf), n = t(e);
  return n.coefficient = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(169.529);
}
function cf(e, t, n) {
  return t === void 0 && (t = 40), n === void 0 && (n = Sr), function(i, r, o, s) {
    var a, l, f;
    o = o === void 0 ? 0 : +o, s = s === void 0 ? 0 : +s;
    for (var c = 0; c < t; c++) {
      var u = e(o, s), h = u[0] - i, p = u[1] - r;
      if (C(h) < n && C(p) < n) break;
      var d = h * h + p * p;
      if (d > a) {
        o -= l /= 2, s -= f /= 2;
        continue;
      }
      a = d;
      var b = (o > 0 ? -1 : 1) * n, g = (s > 0 ? -1 : 1) * n, y = e(o + b, s), v = e(o, s + g), m = (y[0] - u[0]) / b, w = (y[1] - u[1]) / b, S = (v[0] - u[0]) / g, E = (v[1] - u[1]) / g, M = E * m - w * S, G = (C(M) < 0.5 ? 0.5 : 1) / M;
      if (l = (p * S - h * E) * G, f = (h * w - p * m) * G, o += l, s += f, C(l) < n && C(f) < n) break;
    }
    return [o, s];
  };
}
function Us(e, t) {
  var n = e * J(t), i = 30, r;
  do
    t -= r = (t + J(t) - n) / (1 + L(t));
  while (C(r) > W && --i > 0);
  return t / 2;
}
function lf(e, t, n) {
  function i(r, o) {
    return [e * r * L(o = Us(n, o)), t * J(o)];
  }
  return i.invert = function(r, o) {
    return o = Rt(o / t), [r / (e * L(o)), Rt((2 * o + J(2 * o)) / n)];
  }, i;
}
var He = lf(ke / St, ke, T);
function ff() {
  return et(He).scale(169.529);
}
var ai = 2.00276, Is = 1.11072;
function Os(e, t) {
  var n = Us(T, t);
  return [ai * e / (1 / L(t) + Is / L(n)), (t + ke * J(n)) / ai];
}
Os.invert = function(e, t) {
  var n = ai * t, i = t < 0 ? -sn : sn, r = 25, o, s;
  do
    s = n - ke * J(i), i -= o = (J(2 * i) + 2 * i - T * J(s)) / (2 * L(2 * i) + 2 + T * L(s) * ke * L(i));
  while (C(o) > W && --r > 0);
  return s = n - ke * J(i), [e * (1 / L(s) + Is / L(i)) / ai, s];
};
function Ds(e) {
  var t = 0, n = De(e), i = n(t);
  return i.parallel = function(r) {
    return arguments.length ? n(t = r * qt) : t * Lt;
  }, i;
}
function ie(e, t) {
  return [e * L(t), t];
}
ie.invert = function(e, t) {
  return [e / L(t), t];
};
function uf() {
  return et(ie).scale(152.63);
}
function hf(e) {
  if (!e) return ie;
  var t = 1 / me(e);
  function n(i, r) {
    var o = t + e - r, s = o && i * L(r) / o;
    return [o * J(s), t - o * L(s)];
  }
  return n.invert = function(i, r) {
    var o = q(i * i + (r = t - r) * r), s = t + e - o;
    return [o / L(s) * vr(i, r), s];
  }, n;
}
function df() {
  return Ds(hf).scale(123.082).center([0, 26.1441]).parallel(45);
}
function pf(e) {
  var t = L(e);
  function n(i, r) {
    return [i * t, J(r) / t];
  }
  return n.invert = function(i, r) {
    return [i / t, Rt(r * t)];
  }, n;
}
function No() {
  return Ds(pf).parallel(38.58).scale(195.044);
}
function Ls(e, t) {
  var n = q(8 / (3 * T));
  return [
    n * e * (1 - C(t) / T),
    n * t
  ];
}
Ls.invert = function(e, t) {
  var n = q(8 / (3 * T)), i = t / n;
  return [
    e / (n * (1 - C(i) / T)),
    i
  ];
};
function mf() {
  return et(Ls).scale(165.664);
}
function Hs(e, t) {
  var n = q(4 - 3 * J(C(t)));
  return [
    2 / q(6 * T) * e * n,
    Ut(t) * q(2 * T / 3) * (2 - n)
  ];
}
Hs.invert = function(e, t) {
  var n = 2 - C(t) / q(2 * T / 3);
  return [
    e * q(6 * T) / (2 * n),
    Ut(t) * Rt((4 - n * n) / 3)
  ];
};
function gf() {
  return et(Hs).scale(165.664);
}
function Js(e, t) {
  var n = q(T * (4 + T));
  return [
    2 / n * e * (1 + q(1 - 4 * t * t / (T * T))),
    4 / n * t
  ];
}
Js.invert = function(e, t) {
  var n = q(T * (4 + T)) / 2;
  return [
    e * n / (1 + q(1 - t * t * (4 + T) / (4 * T))),
    t * n / 2
  ];
};
function bf() {
  return et(Js).scale(180.739);
}
function Zs(e, t) {
  var n = (2 + St) * J(t);
  t /= 2;
  for (var i = 0, r = 1 / 0; i < 10 && C(r) > W; i++) {
    var o = L(t);
    t -= r = (t + J(t) * (o + 2) - n) / (2 * o * (1 + o));
  }
  return [
    2 / q(T * (4 + T)) * e * (1 + L(t)),
    2 * q(T / (4 + T)) * J(t)
  ];
}
Zs.invert = function(e, t) {
  var n = t * q((4 + T) / T) / 2, i = Rt(n), r = L(i);
  return [
    e / (2 / q(T * (4 + T)) * (1 + r)),
    Rt((i + n * (r + 2)) / (2 + St))
  ];
};
function yf() {
  return et(Zs).scale(180.739);
}
function zs(e, t) {
  return [
    e * (1 + L(t)) / q(2 + T),
    2 * t / q(2 + T)
  ];
}
zs.invert = function(e, t) {
  var n = q(2 + T), i = t * n / 2;
  return [
    n * e / (1 + L(i)),
    i
  ];
};
function wf() {
  return et(zs).scale(173.044);
}
function Ys(e, t) {
  for (var n = (1 + St) * J(t), i = 0, r = 1 / 0; i < 10 && C(r) > W; i++)
    t -= r = (t + J(t) - n) / (1 + L(t));
  return n = q(2 + T), [
    e * (1 + L(t)) / n,
    2 * t / n
  ];
}
Ys.invert = function(e, t) {
  var n = 1 + St, i = q(n / 2);
  return [
    e * 2 * i / (1 + L(t *= i)),
    Rt((t + J(t)) / n)
  ];
};
function vf() {
  return et(Ys).scale(173.044);
}
var hi = 0.7109889596207567, Ie = 0.0528035274542;
function Ws(e, t) {
  return t > -hi ? (e = He(e, t), e[1] += Ie, e) : ie(e, t);
}
Ws.invert = function(e, t) {
  return t > -hi ? He.invert(e, t - Ie) : ie.invert(e, t);
};
function Vs(e, t) {
  return C(t) > hi ? (e = He(e, t), e[1] -= t > 0 ? Ie : -Ie, e) : ie(e, t);
}
Vs.invert = function(e, t) {
  return C(t) > hi ? He.invert(e, t + (t > 0 ? Ie : -Ie)) : ie.invert(e, t);
};
function Sf(e, t) {
  return C(e[0] - t[0]) < W && C(e[1] - t[1]) < W;
}
function Fo(e, t) {
  for (var n = -1, i = e.length, r = e[0], o, s, a, l = []; ++n < i; ) {
    o = e[n], s = (o[0] - r[0]) / t, a = (o[1] - r[1]) / t;
    for (var f = 0; f < t; ++f) l.push([r[0] + f * s, r[1] + f * a]);
    r = o;
  }
  return l.push(o), l;
}
function Ef(e) {
  var t = [], n, i, r, o, s, a, l, f = e[0].length;
  for (l = 0; l < f; ++l)
    n = e[0][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(Fo([
      [i + W, r + W],
      [i + W, o - W],
      [s - W, o - W],
      [s - W, a + W]
    ], 30));
  for (l = e[1].length - 1; l >= 0; --l)
    n = e[1][l], i = n[0][0], r = n[0][1], o = n[1][1], s = n[2][0], a = n[2][1], t.push(Fo([
      [s - W, a - W],
      [s - W, o + W],
      [i + W, o + W],
      [i + W, r - W]
    ], 30));
  return {
    type: "Polygon",
    coordinates: [ur(t)]
  };
}
function wn(e, t, n) {
  var i, r;
  function o(l, f) {
    for (var c = f < 0 ? -1 : 1, u = t[+(f < 0)], h = 0, p = u.length - 1; h < p && l > u[h][2][0]; ++h) ;
    var d = e(l - u[h][1][0], f);
    return d[0] += e(u[h][1][0], c * f > c * u[h][0][1] ? u[h][0][1] : f)[0], d;
  }
  n ? o.invert = n(o) : e.invert && (o.invert = function(l, f) {
    for (var c = r[+(f < 0)], u = t[+(f < 0)], h = 0, p = c.length; h < p; ++h) {
      var d = c[h];
      if (d[0][0] <= l && l < d[1][0] && d[0][1] <= f && f < d[1][1]) {
        var b = e.invert(l - e(u[h][1][0], 0)[0], f);
        return b[0] += u[h][1][0], Sf(o(b[0], b[1]), [l, f]) ? b : null;
      }
    }
  });
  var s = et(o), a = s.stream;
  return s.stream = function(l) {
    var f = s.rotate(), c = a(l), u = (s.rotate([0, 0]), a(l));
    return s.rotate(f), c.sphere = function() {
      Xt(i, u);
    }, c;
  }, s.lobes = function(l) {
    return arguments.length ? (i = Ef(l), t = l.map(function(f) {
      return f.map(function(c) {
        return [
          [c[0][0] * qt, c[0][1] * qt],
          [c[1][0] * qt, c[1][1] * qt],
          [c[2][0] * qt, c[2][1] * qt]
        ];
      });
    }), r = t.map(function(f) {
      return f.map(function(c) {
        var u = e(c[0][0], c[0][1])[0], h = e(c[2][0], c[2][1])[0], p = e(c[1][0], c[0][1])[1], d = e(c[1][0], c[1][1])[1], b;
        return p > d && (b = p, p = d, d = b), [[u, p], [h, d]];
      });
    }), s) : t.map(function(f) {
      return f.map(function(c) {
        return [
          [c[0][0] * Lt, c[0][1] * Lt],
          [c[1][0] * Lt, c[1][1] * Lt],
          [c[2][0] * Lt, c[2][1] * Lt]
        ];
      });
    });
  }, t != null && s.lobes(t), s;
}
var xf = [[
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
function Mf() {
  return wn(Os, xf).scale(160.857);
}
var kf = [[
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
function Po() {
  return wn(Vs, kf).scale(152.63);
}
var Gf = [[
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
function _f() {
  return wn(He, Gf).scale(169.529);
}
var jf = [[
  // northern hemisphere
  [[-180, 35], [-30, 90], [0, 35]],
  [[0, 35], [30, 90], [180, 35]]
], [
  // southern hemisphere
  [[-180, -10], [-102, -90], [-65, -10]],
  [[-65, -10], [5, -90], [77, -10]],
  [[77, -10], [103, -90], [180, -10]]
]];
function Nf() {
  return wn(Ws, jf, cf).rotate([-20, -55]).scale(164.263).center([0, -5.4036]);
}
var Ff = [[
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
function Pf() {
  return wn(ie, Ff).scale(152.63).rotate([-20, 0]);
}
function Rf(e) {
  function t(n, i) {
    if (C(C(i) - St) < W) return [0, i < 0 ? -2 : 2];
    var r = J(i), o = jo((1 + r) / (1 - r), e / 2), s = 0.5 * (o + 1 / o) + L(n *= e);
    return [
      2 * J(n) / s,
      (o - 1 / o) / s
    ];
  }
  return t.invert = function(n, i) {
    var r = C(i);
    if (C(r - 2) < W) return n ? null : [0, Ut(i) * St];
    if (r > 2) return null;
    n /= 2, i /= 2;
    var o = n * n, s = i * i, a = 2 * i / (1 + o + s);
    return a = jo((1 + a) / (1 - a), 1 / e), [
      vr(2 * n, 1 - o - s) / e,
      Rt((a - 1) / (a + 1))
    ];
  }, t;
}
function Tf() {
  var e = 0.5, t = De(Rf), n = t(e);
  return n.spacing = function(i) {
    return arguments.length ? t(e = +i) : e;
  }, n.scale(124.75);
}
function qs(e, t) {
  return [e, 1.25 * ef(me(sn + 0.4 * t))];
}
qs.invert = function(e, t) {
  return [e, 2.5 * wr(tf(0.8 * t)) - 0.625 * T];
};
function Af() {
  return et(qs).scale(108.318);
}
function Ks(e, t) {
  var n = t * t, i = n * n, r = n * i;
  return [
    e * (0.84719 - 0.13063 * n + r * r * (-0.04515 + 0.05494 * n - 0.02326 * i + 331e-5 * r)),
    t * (1.01183 + i * i * (-0.02625 + 0.01926 * n - 396e-5 * i))
  ];
}
Ks.invert = function(e, t) {
  var n = t, i = 25, r, o, s, a;
  do
    o = n * n, s = o * o, n -= r = (n * (1.01183 + s * s * (-0.02625 + 0.01926 * o - 396e-5 * s)) - t) / (1.01183 + s * s * (9 * -0.02625 + 11 * 0.01926 * o + 13 * -396e-5 * s));
  while (C(r) > Sr && --i > 0);
  return o = n * n, s = o * o, a = o * s, [
    e / (0.84719 - 0.13063 * o + a * a * (-0.04515 + 0.05494 * o - 0.02326 * s + 331e-5 * a)),
    n
  ];
};
function Cf() {
  return et(Ks).scale(175.295);
}
function Bs(e, t) {
  if (C(t) < W) return [e, 0];
  var n = me(t), i = e * J(t);
  return [
    J(i) / n,
    t + (1 - L(i)) / n
  ];
}
Bs.invert = function(e, t) {
  if (C(t) < W) return [e, 0];
  var n = e * e + t * t, i = t * 0.5, r = 10, o;
  do {
    var s = me(i), a = 1 / L(i), l = n - 2 * t * i + i * i;
    i -= o = (s * l + 2 * (i - t)) / (2 + l * a * a + 2 * (i - t) * s);
  } while (C(o) > W && --r > 0);
  return s = me(i), [
    (C(t) < C(i + 1 / s) ? Rt(e * s) : Ut(t) * Ut(e) * (Le(C(e * s)) + St)) / J(i),
    i
  ];
};
function Uf() {
  return et(Bs).scale(103.74);
}
var kt = [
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
kt.forEach(function(e) {
  e[1] *= 1.593415793900743;
});
function Qs(e, t) {
  var n = ae(18, C(t) * 36 / T), i = rr(n), r = n - i, o = (u = kt[i])[0], s = u[1], a = (u = kt[++i])[0], l = u[1], f = (u = kt[ae(19, ++i)])[0], c = u[1], u;
  return [
    e * (a + r * (f - o) / 2 + r * r * (f - 2 * a + o) / 2),
    Ut(t) * (l + r * (c - s) / 2 + r * r * (c - 2 * l + s) / 2)
  ];
}
Qs.invert = function(e, t) {
  var n = t * 90, i = ae(18, C(n / 5)), r = nf(0, rr(i));
  do {
    var o = kt[r][1], s = kt[r + 1][1], a = kt[ae(19, r + 2)][1], l = a - o, f = a - 2 * s + o, c = 2 * (C(t) - s) / l, u = f / l, h = c * (1 - u * c * (1 - 2 * u * c));
    if (h >= 0 || r === 1) {
      n = (t >= 0 ? 5 : -5) * (h + i);
      var p = 50, d;
      do
        i = ae(18, C(n) / 5), r = rr(i), h = i - r, o = kt[r][1], s = kt[r + 1][1], a = kt[ae(19, r + 2)][1], n -= (d = Ut(t) * (s + h * (a - o) / 2 + h * h * (a - 2 * s + o) / 2) - t) * Lt;
      while (C(d) > Sr && --p > 0);
      break;
    }
  } while (--r >= 0);
  var b = kt[r][0], g = kt[r + 1][0], y = kt[ae(19, r + 2)][0];
  return [
    e / (g + h * (y - b) / 2 + h * h * (y - 2 * g + b) / 2),
    n * qt
  ];
};
function If() {
  return et(Qs).scale(152.63);
}
function Of(e) {
  function t(n, i) {
    var r = L(i), o = (e - 1) / (e - r * L(n));
    return [
      o * r * J(n),
      o * J(i)
    ];
  }
  return t.invert = function(n, i) {
    var r = n * n + i * i, o = q(r), s = (e - q(1 - r * (e + 1) / (e - 1))) / ((e - 1) / o + o / (e - 1));
    return [
      vr(n * s, o * q(1 - s * s)),
      o ? Rt(i * s / o) : 0
    ];
  }, t;
}
function Df(e, t) {
  var n = Of(e);
  if (!t) return n;
  var i = L(t), r = J(t);
  function o(s, a) {
    var l = n(s, a), f = l[1], c = f * r / (e - 1) + i;
    return [
      l[0] * i / c,
      f / c
    ];
  }
  return o.invert = function(s, a) {
    var l = (e - 1) / (e - 1 - a * r);
    return n.invert(l * s, l * a * i);
  }, o;
}
function Ro() {
  var e = 2, t = 0, n = De(Df), i = n(e, t);
  return i.distance = function(r) {
    return arguments.length ? n(e = +r, t) : e;
  }, i.tilt = function(r) {
    return arguments.length ? n(e, t = r * qt) : t * Lt;
  }, i.scale(432.147).clipAngle(Le(1 / e) * Lt - 1e-6);
}
function Xs(e, t) {
  var n = me(t / 2), i = J(sn * n);
  return [
    e * (0.74482 - 0.34588 * i * i),
    1.70711 * n
  ];
}
Xs.invert = function(e, t) {
  var n = t / 1.70711, i = J(sn * n);
  return [
    e / (0.74482 - 0.34588 * i * i),
    2 * wr(n)
  ];
};
function Lf() {
  return et(Xs).scale(146.153);
}
function $s(e, t) {
  if (C(t) < W) return [e, 0];
  var n = C(t / St), i = Rt(n);
  if (C(e) < W || C(C(t) - St) < W) return [0, Ut(t) * T * me(i / 2)];
  var r = L(i), o = C(T / e - e / T) / 2, s = o * o, a = r / (n + r - 1), l = a * (2 / n - 1), f = l * l, c = f + s, u = a - f, h = s + a;
  return [
    Ut(e) * T * (o * u + q(s * u * u - c * (a * a - f))) / c,
    Ut(t) * T * (l * h - o * q((s + 1) * c - h * h)) / c
  ];
}
$s.invert = function(e, t) {
  if (C(t) < W) return [e, 0];
  if (C(e) < W) return [0, St * J(2 * wr(t / T))];
  var n = (e /= T) * e, i = (t /= T) * t, r = n + i, o = r * r, s = -C(t) * (1 + r), a = s - 2 * i + n, l = -2 * s + 1 + 2 * i + o, f = i / l + (2 * a * a * a / (l * l * l) - 9 * s * a / (l * l)) / 27, c = (s - a * a / (3 * l)) / l, u = 2 * q(-c / 3), h = Le(3 * f / (c * u)) / 3;
  return [
    T * (r - 1 + q(1 + 2 * (n - i) + o)) / (2 * e),
    Ut(t) * T * (-u * L(h + T / 3) - a / (3 * l))
  ];
};
function Hf() {
  return et($s).scale(79.4183);
}
function ta(e, t) {
  var n = Er(e, t);
  return [
    (n[0] + e / St) / 2,
    (n[1] + t) / 2
  ];
}
ta.invert = function(e, t) {
  var n = e, i = t, r = 25;
  do {
    var o = L(i), s = J(i), a = J(2 * i), l = s * s, f = o * o, c = J(n), u = L(n / 2), h = J(n / 2), p = h * h, d = 1 - f * u * u, b = d ? Le(o * u) * q(g = 1 / d) : g = 0, g, y = 0.5 * (2 * b * o * h + n / St) - e, v = 0.5 * (b * s + i) - t, m = 0.5 * g * (f * p + b * o * u * l) + 0.5 / St, w = g * (c * a / 4 - b * s * h), S = 0.125 * g * (a * h - b * s * f * c), E = 0.5 * g * (l * u + b * p * o) + 0.5, M = w * S - E * m, G = (v * w - y * E) / M, _ = (y * S - v * m) / M;
    n -= G, i -= _;
  } while ((C(G) > W || C(_) > W) && --r > 0);
  return [n, i];
};
function To() {
  return et(ta).scale(158.837);
}
const Jf = "http://www.w3.org/2000/svg", Zf = {
  density: null,
  // grid stride; null aims for about 30 arrows across
  scale: 18,
  // px length of an arrow at the top of the speed range
  color: "rgba(255,255,255,0.85)",
  cmap: null,
  // colour arrows by speed instead
  linewidth: 1,
  headSize: 3,
  // px
  vmin: null,
  vmax: null
}, zf = {
  density: null,
  // grid stride; null aims for about 24 barbs across
  length: 8,
  // px staff length
  color: "rgba(226,232,240,0.95)",
  cmap: null,
  linewidth: 1,
  pennant: 50,
  // speed per pennant (triangle)
  full: 10,
  // speed per full barb
  half: 5,
  // speed per half barb
  flip: !1,
  // barbs on the other side (southern-hemisphere convention)
  vmin: null,
  vmax: null
};
class ea {
  constructor(t, n, i, r, o) {
    this.lons = t, this.lats = n;
    const s = t.length, a = n.length;
    this.u = qn(i, a, s), this.v = qn(r, a, s);
    const l = this.u.map((f, c) => Math.hypot(f, this.v[c]));
    [this.minSpeed, this.maxSpeed] = li(l, o.vmin, o.vmax), this.colorFn = o.cmap ? ne(o.cmap) : null, this.color = o.color;
  }
  stroke(t) {
    if (!this.colorFn) return this.color;
    const n = (t - this.minSpeed) / (this.maxSpeed - this.minSpeed || 1);
    return `rgb(${this.colorFn(Math.max(0, Math.min(1, n))).join(",")})`;
  }
  /** Visit every `density`-th grid point holding a finite vector. */
  *points(t) {
    const n = this.lons.length, i = this.lats.length;
    for (let r = 0; r < i; r += t)
      for (let o = 0; o < n; o += t) {
        const s = r * n + o, a = this.u[s], l = this.v[s];
        Number.isFinite(a) && Number.isFinite(l) && (yield { lon: this.lons[o], lat: this.lats[r], u: a, v: l });
      }
  }
}
function na(e, t, n, i, r) {
  const o = e([t, n]), s = Math.cos(n * Math.PI / 180);
  if (!Zn(o) || s < 1e-6) return null;
  const a = 0.1, l = n + a <= 90 ? a : -a, f = e([t + a / s, n]), c = e([t, n + l]);
  if (!Zn(f) || !Zn(c)) return null;
  const u = Math.sign(l), h = (f[0] - o[0]) * i + (c[0] - o[0]) * u * r, p = (f[1] - o[1]) * i + (c[1] - o[1]) * u * r, d = Math.hypot(h, p);
  return d > 0 ? { p0: o, dir: [h / d, p / d] } : null;
}
function Zn(e) {
  return e != null && Number.isFinite(e[0]) && Number.isFinite(e[1]);
}
function tn(e, t) {
  const n = document.createElementNS(Jf, e);
  for (const [i, r] of Object.entries(t)) n.setAttribute(i, String(r));
  return n;
}
class Yf {
  constructor(t, n, i, r, o = {}) {
    this._opts = { ...Zf, ...o }, this._grid = new ea(t, n, i, r, this._opts);
  }
  /** Render arrows into `group`, replacing its contents. */
  render(t, n) {
    const i = this._opts, r = this._grid;
    t.replaceChildren();
    const o = i.density ?? Math.max(1, Math.round(r.lons.length / 30));
    for (const { lon: s, lat: a, u: l, v: f } of r.points(o)) {
      const c = Math.hypot(l, f);
      if (c === 0) continue;
      const u = na(n, s, a, l, f);
      if (!u) continue;
      const h = Math.min(c, r.maxSpeed) / r.maxSpeed * i.scale, [p, d] = u.dir, b = r.stroke(c), g = u.p0[0] - p * h / 2, y = u.p0[1] - d * h / 2, v = u.p0[0] + p * h / 2, m = u.p0[1] + d * h / 2;
      t.appendChild(tn("line", {
        x1: g,
        y1: y,
        x2: v,
        y2: m,
        stroke: b,
        "stroke-width": i.linewidth,
        "stroke-linecap": "round"
      }));
      const w = Math.atan2(d, p), S = i.headSize, E = [v - S * Math.cos(w - Math.PI / 7), m - S * Math.sin(w - Math.PI / 7)], M = [v - S * Math.cos(w + Math.PI / 7), m - S * Math.sin(w + Math.PI / 7)];
      t.appendChild(tn("polygon", { points: `${v},${m} ${E} ${M}`, fill: b }));
    }
  }
}
class Wf {
  constructor(t, n, i, r, o = {}) {
    this._opts = { ...zf, ...o }, this._grid = new ea(t, n, i, r, this._opts);
  }
  /** Render barbs into `group`, replacing its contents. */
  render(t, n) {
    const i = this._opts, r = this._grid;
    t.replaceChildren();
    const o = i.density ?? Math.max(1, Math.round(r.lons.length / 24)), s = i.length, a = (l) => l.toFixed(2);
    for (const { lon: l, lat: f, u: c, v: u } of r.points(o)) {
      const h = Math.hypot(c, u), p = r.stroke(h);
      if (h < i.half / 2) {
        const F = n([l, f]);
        if (!Zn(F)) continue;
        t.appendChild(tn("circle", {
          cx: F[0],
          cy: F[1],
          r: 2.5,
          fill: "none",
          stroke: p,
          "stroke-width": i.linewidth
        }));
        continue;
      }
      const d = na(n, l, f, -c, -u);
      if (!d) continue;
      const [b, g] = d.dir, y = i.flip ? -1 : 1, v = -g * y, m = b * y, [w, S] = d.p0, E = w + b * s, M = S + g * s, G = [`M${a(w)},${a(S)}L${a(E)},${a(M)}`];
      let _ = h;
      const j = Math.floor(_ / i.pennant);
      _ -= j * i.pennant;
      const N = Math.floor(_ / i.full);
      _ -= N * i.full;
      const U = Math.round(_ / i.half), Y = s / 6, Z = s * 0.55;
      let k = 0;
      const H = (F) => [E - b * F, M - g * F];
      for (let F = 0; F < j; F++) {
        const [K, ot] = H(k), [re, At] = H(k + Y);
        t.appendChild(tn("polygon", {
          points: `${a(K)},${a(ot)} ${a(K + v * Z)},${a(ot + m * Z)} ${a(re)},${a(At)}`,
          fill: p
        })), k += Y * 1.6;
      }
      j > 0 && (k += Y * 0.4);
      for (let F = 0; F < N; F++) {
        const [K, ot] = H(k);
        G.push(`M${a(K)},${a(ot)}L${a(K + v * Z - b * Y * 0.6)},${a(ot + m * Z - g * Y * 0.6)}`), k += Y;
      }
      for (let F = 0; F < U; F++) {
        k === 0 && (k = Y);
        const [K, ot] = H(k);
        G.push(`M${a(K)},${a(ot)}L${a(K + v * Z * 0.5 - b * Y * 0.3)},${a(ot + m * Z * 0.5 - g * Y * 0.3)}`), k += Y;
      }
      t.appendChild(tn("path", {
        d: G.join(""),
        stroke: p,
        "stroke-width": i.linewidth,
        "stroke-linecap": "round",
        fill: "none"
      }));
    }
  }
}
const ia = {
  // ── cylindrical ──
  equirectangular: ko,
  platecarree: ko,
  mercator: Yl,
  transversemercator: $l,
  miller: Af,
  cylindricalequalarea: No,
  lambertcylindrical: No,
  // ── pseudocylindrical ──
  naturalearth: _o,
  naturalearth1: _o,
  naturalearth2: Cf,
  robinson: If,
  mollweide: ff,
  sinusoidal: uf,
  equalearth: Kl,
  eckert1: mf,
  eckert2: gf,
  eckert3: bf,
  eckert4: yf,
  eckert5: wf,
  eckert6: vf,
  // ── azimuthal ──
  orthographic: Ql,
  stereographic: Xl,
  azimuthalequalarea: Pi,
  equalarea: Pi,
  lambertazimuthalequalarea: Pi,
  azimuthalequidistant: zl,
  gnomonic: Bl,
  nearsideperspective: Ro,
  satellite: Ro,
  // ── conic ──
  conicequalarea: Fi,
  albersequalarea: Fi,
  albers: Fi,
  conicconformal: Mo,
  lambertconformal: Mo,
  conicequidistant: Go,
  equidistantconic: Go,
  // ── other / interrupted ──
  aitoff: of,
  hammer: af,
  winkeltripel: To,
  winkel3: To,
  bonne: df,
  polyconic: Uf,
  lagrange: Tf,
  vandergrinten: Hf,
  times: Lf,
  interruptedgoodehomolosine: Po,
  interruptedhomolosine: Po,
  interruptedmollweide: _f,
  interruptedsinusoidal: Pf,
  interruptedboggs: Mf,
  interruptedsinumollweide: Nf
}, Vf = /* @__PURE__ */ new Set([
  "conicequalarea",
  "albersequalarea",
  "albers",
  "conicconformal",
  "lambertconformal",
  "conicequidistant",
  "equidistantconic"
]), qf = /* @__PURE__ */ new Set([
  "orthographic",
  "stereographic",
  "azimuthalequalarea",
  "equalarea",
  "lambertazimuthalequalarea",
  "azimuthalequidistant",
  "gnomonic",
  "nearsideperspective",
  "satellite"
]), Kf = Object.keys(ia);
function ra(e) {
  return (e || "equirectangular").toLowerCase().replace(/[\s_-]/g, "");
}
function Bf(e) {
  const t = ia[ra(e)];
  if (!t)
    throw new Error(`terraplot: unknown projection "${e}". Known: ${Kf.join(", ")}`);
  return t;
}
const Qf = 960;
class pu {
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
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("GeoMap: container element not found");
    const i = Bf(n.projection), {
      projection: r = "equirectangular",
      background: o = "#090912",
      graticule: s = !0,
      graticuleColor: a = "rgba(255,255,255,0.09)",
      center: l = [0, 0],
      rotate: f = null,
      tooltip: c = !0,
      interactive: u = !0,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent: h = null,
      // Projection parameters (cartopy-style)
      parallels: p = null,
      // [lat1, lat2] for conic projections
      clipAngle: d = null,
      // degrees — azimuthal clip disc
      distance: b = null,
      // satellite / NearsidePerspective: multiples of Earth radius
      tilt: g = null,
      // satellite tilt in degrees
      precision: y = null
      // adaptive resampling precision
    } = n;
    this._background = o, this._layers = [], this._featureGroups = [], this._markers = [], this._titleEl = null, this._clickHandlers = [], this._nextId = 0, this._gratEl = null, this._extent = h || null, this._projKey = ra(r), this._projParams = { parallels: p, clipAngle: d, distance: b, tilt: g, precision: y }, this._bgImageData = null, this._gridlines = null, this._geoLayers = [], this._animations = [], this._abort = new AbortController();
    const { signal: v } = this._abort, m = this._el.getBoundingClientRect();
    this._w = m.width || 900, this._h = m.height || 500, getComputedStyle(this._el).position === "static" && (this._el.style.position = "relative"), this._el.style.overflow = "hidden", this._el.style.background = o, this._canvas = document.createElement("canvas"), this._canvas.width = this._w, this._canvas.height = this._h, Object.assign(this._canvas.style, { position: "absolute", top: "0", left: "0" }), this._el.appendChild(this._canvas), this._ctx = this._canvas.getContext("2d");
    const S = "http://www.w3.org/2000/svg";
    if (this._NS = S, this._svg = document.createElementNS(S, "svg"), this._svg.setAttribute("width", this._w), this._svg.setAttribute("height", this._h), Object.assign(this._svg.style, {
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
    }), this._el.appendChild(this._tip), this._canvas.addEventListener("mousemove", (E) => this._onMove(E), { signal: v }), this._canvas.addEventListener("mouseleave", () => {
      this._tip.style.display = "none";
    }, { signal: v })), this._canvas.style.pointerEvents = "auto", this._canvas.addEventListener("click", (E) => this._onClick(E), { signal: v }), u && this._setupInteraction(), this._resizeObs = new ResizeObserver(() => this._handleResize()), this._resizeObs.observe(this._el), this._proj = i(), this._applyProjParams(), this._proj.fitSize([this._w, this._h], { type: "Sphere" }), f && this._proj.rotate ? this._proj.rotate(f) : (l[0] !== 0 || l[1] !== 0) && this._proj.rotate && this._proj.rotate([-l[0], -l[1], 0]), h) {
      const [E, M, G, _] = h, j = Math.min(this._w, this._h) * 0.04, N = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[E, G], [E, _], [M, _], [M, G], [E, G]]]
        }
      };
      this._proj.fitExtent([[j, j], [this._w - j, this._h - j]], N);
    }
    this._path = Rn().projection(this._proj), this._sphereSvg = document.createElementNS(S, "svg"), this._sphereSvg.setAttribute("width", this._w), this._sphereSvg.setAttribute("height", this._h), Object.assign(this._sphereSvg.style, {
      position: "absolute",
      top: "0",
      left: "0",
      pointerEvents: "none"
    }), this._sphereEl = document.createElementNS(S, "path"), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._sphereEl.setAttribute("fill", o), this._sphereEl.setAttribute("stroke", "rgba(255,255,255,0.25)"), this._sphereEl.setAttribute("stroke-width", "1"), this._sphereSvg.appendChild(this._sphereEl), this._el.insertBefore(this._sphereSvg, this._canvas), s && (this._gratEl = document.createElementNS(S, "path"), this._gratEl.setAttribute("d", this._path(po()())), this._gratEl.setAttribute("fill", "none"), this._gratEl.setAttribute("stroke", a), this._gratEl.setAttribute("stroke-width", "0.5"), this._svg.appendChild(this._gratEl)), n.earthSurface === "satellite" ? this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-night.jpg") : (n.earthSurface === "shaded_relief" || n.earthSurface === "stock") && this.addBackgroundImage("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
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
    return this._addField("pcolormesh", t, n, i, r);
  }
  /**
   * Banded colour-filled field — equivalent to ax.contourf() in cartopy.
   * Bands break at the same thresholds contour() draws for the same `levels`
   * (a band count or explicit edges), coloured across the whole colormap.
   * @param {number|number[]} opts.levels  Number of bands, or explicit edges
   */
  contourf(t, n, i, r = {}) {
    return this._addField("contourf", t, n, i, { levels: 12, ...r });
  }
  // Field layers rasterise into one canvas; the most recent one is drawn.
  _addField(t, n, i, r, o) {
    const s = ++this._nextId;
    return this._layers.push({ id: s, type: t, opts: o, raster: $f(t, n, i, r, o) }), this._paintRaster(), s;
  }
  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(t, n, i, r = {}) {
    const o = ++this._nextId, s = Xf(t, n, i, r), a = this._renderContourSvg(s, r);
    return this._svg.appendChild(a), this._layers.push({ id: o, type: "contour", opts: r, isolines: s, svgGroup: a }), o;
  }
  /**
   * Add a geographic feature (coastlines, borders) as SVG paths.
   * GeoJSON is fetched once and cached for reprojection on setExtent().
   * @param {string} type   'coastlines' | 'borders'
   * @param {object} opts   { color, linewidth, opacity, url }
   */
  addFeature(t, n = {}) {
    const i = Kc.has(t), r = t === "coastlines" ? "rgba(200,220,255,0.85)" : i ? "none" : "rgba(180,180,200,0.5)", {
      color: o = r,
      linewidth: s = 0.8,
      opacity: a = 1,
      url: l = null,
      // Areal features (land/ocean/lakes) fill by default; line features don't.
      fill: f = i ? Bc[t] : "none",
      scale: c = "110m"
    } = n, u = this._featureGroups.find((y) => y.type === t);
    if (u)
      return u.opts = { color: o, linewidth: s, opacity: a, fill: f }, u.svgGroup.setAttribute("opacity", String(a)), u.geojson && this._renderFeature(u), this;
    const h = l || es(t, c);
    if (!h)
      return console.warn(`[GeoMap] No URL for feature: ${t}`), this;
    const p = this._NS, d = document.createElementNS(p, "g");
    d.setAttribute("class", `tp-feature-${t}`), d.setAttribute("opacity", String(a)), (i && f && f !== "none" ? this._sphereSvg : this._svg).appendChild(d);
    const g = { type: t, opts: { color: o, linewidth: s, opacity: a, fill: f }, svgGroup: d, geojson: null };
    return this._featureGroups.push(g), fetch(h).then((y) => y.json()).then((y) => {
      g.geojson = y, this._renderFeature(g);
    }).catch((y) => console.warn(`[GeoMap] Feature fetch failed for ${t}:`, y)), this;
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
    const f = new Yf(t, n, i, r, o);
    return f.render(l, (c) => this._proj(c)), this._layers.push({ id: s, type: "quiver", lons: t, lats: n, u: i, v: r, opts: o, svgGroup: l, qLayer: f }), s;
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
    } = i, l = this._NS, f = document.createElementNS(l, "g");
    f.setAttribute("class", "tp-marker");
    const c = document.createElementNS(l, "circle"), u = document.createElementNS(l, "circle");
    f.appendChild(u), f.appendChild(c);
    let h = null;
    r && (h = document.createElementNS(l, "text"), h.setAttribute("font-size", "11"), h.setAttribute("font-family", "system-ui, sans-serif"), h.setAttribute("fill", "#e2e8f0"), h.setAttribute("paint-order", "stroke"), h.setAttribute("stroke", "rgba(0,0,0,0.85)"), h.setAttribute("stroke-width", "3"), h.textContent = r, f.appendChild(h));
    const p = { lat: t, lon: n, color: o, size: s, ringColor: a, label: r, svgEl: f, circleEl: c, ringEl: u, labelEl: h, id: ++this._nextId };
    return this._markers.push(p), this._svg.appendChild(f), this._renderMarker(p), p.id;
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
    var f;
    if (!this._clickHandlers.length) return;
    const n = this._canvas.getBoundingClientRect(), i = t.clientX - n.left, r = t.clientY - n.top, o = this._invert(i, r);
    if (!o) return;
    const [s, a] = o, l = ((f = this._topField()) == null ? void 0 : f.raster.grid.sample(s, a)) ?? NaN;
    for (const c of this._clickHandlers) c({ lat: a, lon: s, value: l, x: i, y: r });
  }
  /**
   * Geographic [lon, lat] under canvas pixel (px, py), or null off the map —
   * outside an azimuthal disc, or where the inverse does not project back to
   * the pixel (the repeated copies beyond a projection's edge).
   */
  _invert(t, n) {
    if (this._projKey === "orthographic") {
      const [o, s] = this._proj.translate(), a = this._proj.scale();
      if ((t - o) ** 2 + (n - s) ** 2 > a * a) return null;
    }
    const i = this._proj.invert([t, n]);
    if (!i || !Number.isFinite(i[0]) || !Number.isFinite(i[1])) return null;
    const r = this._proj(i);
    return r && (Math.abs(r[0] - t) > 1 || Math.abs(r[1] - n) > 1) ? null : i;
  }
  _setupInteraction() {
    const { signal: t } = this._abort;
    let n = !1, i = !1, r, o, s, a;
    this._canvas.style.cursor = "grab", this._canvas.addEventListener("mousedown", (c) => {
      n = !0, i = !1, r = c.clientX, o = c.clientY;
      const u = this._proj.translate();
      s = u[0], a = u[1], this._canvas.style.cursor = "grabbing", c.preventDefault();
    }, { signal: t });
    const l = (c) => {
      if (!n) return;
      const u = c.clientX - r, h = c.clientY - o;
      (Math.abs(u) > 3 || Math.abs(h) > 3) && (i = !0), this._proj.translate([s + u, a + h]), this._redrawAll();
    }, f = () => {
      n && (n = !1, this._canvas.style.cursor = "grab");
    };
    window.addEventListener("mousemove", l, { signal: t }), window.addEventListener("mouseup", f, { signal: t }), this._canvas.addEventListener("click", (c) => {
      i && (c.stopImmediatePropagation(), i = !1);
    }, { capture: !0, signal: t }), this._el.addEventListener("wheel", (c) => {
      c.preventDefault();
      const u = c.deltaY < 0 ? 1.12 : 1 / 1.12, h = this._canvas.getBoundingClientRect(), p = c.clientX - h.left, d = c.clientY - h.top, b = this._proj.scale(), g = this._proj.translate(), y = b * u, v = p - (p - g[0]) * (y / b), m = d - (d - g[1]) * (y / b);
      this._proj.scale(y).translate([v, m]), this._redrawAll();
    }, { passive: !1, signal: t });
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
    return qf.has(this._projKey);
  }
  /** True when the active projection takes standard parallels. */
  get isConic() {
    return Vf.has(this._projKey);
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
      linestyle: f = null,
      opacity: c = 1,
      drawLabels: u = !1,
      labelColor: h = "rgba(226,232,240,0.92)",
      labelSize: p = 10,
      labelPadding: d = 4,
      dms: b = !1
    } = t.opts;
    t.svgGroup.innerHTML = "", t.svgGroup.setAttribute("opacity", String(c));
    const g = i ?? An(-180, 180, o), y = r ?? An(-90, 90, s), v = g.map((M) => ({
      lon: M,
      coords: An(-90, 90, 2).map((G) => [M, G])
    })), m = y.map((M) => ({
      lat: M,
      coords: An(-180, 180, 2).map((G) => [G, M])
    })), w = Ri(f), S = (M) => {
      const G = document.createElementNS(n, "path");
      return G.setAttribute("d", this._path({ type: "LineString", coordinates: M }) || ""), G.setAttribute("fill", "none"), G.setAttribute("stroke", a), G.setAttribute("stroke-width", String(l)), w && G.setAttribute("stroke-dasharray", w), t.svgGroup.appendChild(G), G;
    };
    for (const M of v) S(M.coords);
    for (const M of m) S(M.coords);
    if (!u) return;
    const E = (M, G, _, j, N) => {
      const U = document.createElementNS(n, "text");
      U.setAttribute("x", String(M)), U.setAttribute("y", String(G)), U.setAttribute("font-size", String(p)), U.setAttribute("font-family", "system-ui, sans-serif"), U.setAttribute("fill", h), U.setAttribute("text-anchor", j), U.setAttribute("dominant-baseline", N), U.setAttribute("paint-order", "stroke"), U.setAttribute("stroke", "rgba(0,0,0,0.8)"), U.setAttribute("stroke-width", "3"), U.textContent = _, t.svgGroup.appendChild(U);
    };
    for (const M of v) {
      const G = M.coords.map((j) => this._proj(j)).filter((j) => this._inView(j));
      if (!G.length) continue;
      const _ = G.reduce((j, N) => N[1] > j[1] ? N : j);
      E(
        _[0],
        Math.min(_[1] + d + p, this._h - 2),
        Ii(M.lon, b),
        "middle",
        "hanging"
      );
    }
    for (const M of m) {
      const G = M.coords.map((j) => this._proj(j)).filter((j) => this._inView(j));
      if (!G.length) continue;
      const _ = G.reduce((j, N) => N[0] < j[0] ? N : j);
      E(
        Math.max(_[0] - d, 2),
        _[1],
        Ui(M.lat, b),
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
      r.closed && o.length > 1 && (o = [...o, o[0]]), r.geodesic && (o = tu(o, r.geodesicSteps ?? 24));
      const s = r.fill && r.fill !== "none" ? { type: "Polygon", coordinates: [o] } : { type: "LineString", coordinates: o }, a = document.createElementNS(n, "path");
      a.setAttribute("d", this._path(s) || ""), a.setAttribute("fill", r.fill || "none"), a.setAttribute("stroke", r.color ?? "#fbbf24"), a.setAttribute("stroke-width", String(r.linewidth ?? 1.5)), a.setAttribute("stroke-linejoin", "round"), a.setAttribute("stroke-linecap", "round"), r.opacity != null && a.setAttribute("opacity", String(r.opacity));
      const l = Ri(r.linestyle);
      if (l && a.setAttribute("stroke-dasharray", l), i.appendChild(a), r.marker)
        for (const f of t.coords) {
          const c = this._proj(f);
          this._inView(c) && i.appendChild(Ao(
            n,
            c,
            r.markerSize ?? 4,
            r.markerColor ?? r.color ?? "#fbbf24",
            r.marker
          ));
        }
      return;
    }
    if (t.kind === "scatter") {
      const { lons: o, lats: s } = t, a = Math.min(o.length, s.length), l = r.values && r.cmap ? ne(r.cmap) : null;
      let f = r.vmin, c = r.vmax;
      l && (f == null || c == null) && (f = Math.min(...r.values), c = Math.max(...r.values));
      const u = c - f || 1;
      for (let h = 0; h < a; h++) {
        const p = this._proj([o[h], s[h]]);
        if (!this._inView(p)) continue;
        const d = l ? `rgb(${l(Math.max(0, Math.min(1, (r.values[h] - f) / u))).join(",")})` : Array.isArray(r.color) ? r.color[h] : r.color ?? "#fbbf24", b = Array.isArray(r.sizes) ? r.sizes[h] : r.size ?? 5, g = Ao(n, p, b, d, r.marker || "o");
        r.alpha != null && g.setAttribute("opacity", String(r.alpha)), r.edgeColor && g.setAttribute("stroke", r.edgeColor), r.edgeWidth != null && g.setAttribute("stroke-width", String(r.edgeWidth));
        const y = r.tooltips ? r.tooltips[h] : r.tooltip || null;
        if (y) {
          const v = document.createElementNS(n, "title");
          v.textContent = typeof y == "object" ? JSON.stringify(y, null, 2) : String(y), g.appendChild(v), g.style.pointerEvents = "auto", g.style.cursor = "pointer";
        }
        i.appendChild(g);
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
      const s = Ri(r.linestyle);
      s && o.setAttribute("stroke-dasharray", s), i.appendChild(o);
      return;
    }
    t.kind === "barbs" && (t.layer || (t.layer = new Wf(t.lons, t.lats, t.u, t.v, r)), t.layer.render(i, (o) => this._proj(o)));
  }
  // ── Animation ─────────────────────────────────────────────────────────────
  /**
   * Animate through field frames. Same API as GeoSphere.animate(): frames is
   * an array of { lons, lats, field } or the compact
   * { lons, lats, frames: [{ field, coord_value }] } from unpackFrames().
   *
   * options: type ('pcolormesh' | 'contourf' | 'contour'), interval, loop,
   * autoplay, layerOptions, onFrame(index, frame), labels.
   *
   * The animation is one layer: clear(handle.id) removes it. Returns the
   * animation handle (see createAnimation) with its layer `id`.
   */
  animate(t, n = {}) {
    const {
      type: i = "pcolormesh",
      interval: r = 600,
      loop: o = !0,
      autoplay: s = !0,
      layerOptions: a = {},
      onFrame: l = null,
      labels: f = null
    } = n, { list: c, lons: u, lats: h } = ns(t);
    let p = null;
    const d = (y) => {
      const v = c[y];
      p !== null && this.clear(p), p = this[i](u ?? v.lons, h ?? v.lats, v.field, a), g.id = p, l == null || l(y, v);
    }, b = f ?? (c.every((y) => y.coord_value != null) ? c.map((y) => String(y.coord_value)) : null), g = is(c.length, d, { interval: r, loop: o, labels: b });
    return this._animations.push(g), g.seek(0), s && g.play(), g;
  }
  // ── Layer management ──────────────────────────────────────────────────────
  /** Remove layers by id (as returned by the plot call) or by type. */
  clear(t) {
    var i;
    const n = this._layers.filter((r) => r.id === t || r.type === t);
    if (n.length) {
      for (const r of n) (i = r.svgGroup) == null || i.remove();
      this._layers = this._layers.filter((r) => !n.includes(r)), n.some((r) => r.raster) && this._paintRaster();
    }
  }
  clearAll() {
    this._layers.forEach((t) => {
      var n;
      return (n = t.svgGroup) == null ? void 0 : n.remove();
    }), this._layers = [], this._geoLayers.forEach((t) => {
      var n;
      return (n = t.svgGroup) == null ? void 0 : n.remove();
    }), this._geoLayers = [], this._paintRaster();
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
    var t, n;
    this._animations.forEach((i) => i.pause()), this._animations = [], this._abort.abort(), this._resizeObs.disconnect(), this._clickHandlers = [], this._layers.forEach((i) => {
      var r;
      return (r = i.svgGroup) == null ? void 0 : r.remove();
    }), this._layers = [], this._featureGroups.forEach((i) => i.svgGroup.remove()), this._featureGroups = [], this._markers.forEach((i) => i.svgEl.remove()), this._markers = [], this._geoLayers.forEach((i) => {
      var r;
      return (r = i.svgGroup) == null ? void 0 : r.remove();
    }), this._geoLayers = [], (t = this._gridlines) == null || t.svgGroup.remove(), this._gridlines = null, this._svg.remove(), this._sphereSvg.remove(), this._canvas.remove(), (n = this._tip) == null || n.remove();
  }
  _handleResize() {
    const t = this._el.getBoundingClientRect(), n = Math.round(t.width || this._w), i = Math.round(t.height || this._h);
    if (n === this._w && i === this._h || n < 10 || i < 10) return;
    this._w = n, this._h = i, this._canvas.width = n, this._canvas.height = i, this._svg.setAttribute("width", n), this._svg.setAttribute("height", i), this._sphereSvg.setAttribute("width", n), this._sphereSvg.setAttribute("height", i);
    const r = this._proj.rotate ? this._proj.rotate() : null;
    if (this._extent) {
      const [o, s, a, l] = this._extent, f = Math.min(n, i) * 0.04;
      this._proj.fitExtent(
        [[f, f], [n - f, i - f]],
        { type: "Feature", geometry: {
          type: "Polygon",
          coordinates: [[[o, a], [o, l], [s, l], [s, a], [o, a]]]
        } }
      );
    } else
      this._proj.fitSize([n, i], { type: "Sphere" }), r && this._proj.rotate && this._proj.rotate(r);
    this._path = Rn().projection(this._proj), this._redrawAll(), this._titleEl && this._titleEl.setAttribute("x", n / 2);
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
    ), this._path = Rn().projection(this._proj), this._redrawAll(), this;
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
  _redrawAll() {
    this._path = Rn().projection(this._proj), this._sphereEl.setAttribute("d", this._path({ type: "Sphere" })), this._gratEl && this._gratEl.setAttribute("d", this._path(po()())), this._paintRaster();
    for (const t of this._layers) {
      if (t.type !== "contour") continue;
      const n = this._renderContourSvg(t.isolines, t.opts);
      t.svgGroup.replaceWith(n), t.svgGroup = n;
    }
    for (const t of this._featureGroups)
      t.geojson && this._renderFeature(t);
    for (const t of this._layers)
      t.type === "quiver" && t.qLayer.render(t.svgGroup, (n) => this._proj(n));
    for (const t of this._markers) this._renderMarker(t);
    this._renderGridlines();
    for (const t of this._geoLayers) this._renderGeoLayer(t);
  }
  // Projects precomputed isolines (see contourIsolines) into an SVG <g>, for
  // contour() and for every redraw after a pan, zoom or resize.
  _renderContourSvg(t, n) {
    const { color: i = "rgba(255,255,255,0.75)", alpha: r = 0.9, linewidth: o = 1.2, chaikin: s = 2 } = n, a = document.createElementNS(this._NS, "g");
    a.setAttribute("opacity", String(r));
    const l = Math.max(100, this._w * 0.25);
    for (const { stroke: f, runs: c } of t)
      for (const u of c)
        for (const h of this._splitAtSeams(u, l)) {
          if (h.length < 2) continue;
          const p = document.createElementNS(this._NS, "path");
          p.setAttribute("d", this._path({
            type: "LineString",
            coordinates: s > 0 ? dr(h, s) : h
          })), p.setAttribute("fill", "none"), p.setAttribute("stroke", f ?? i), p.setAttribute("stroke-width", String(o)), a.appendChild(p);
        }
    return a;
  }
  /** Split a lon/lat polyline where it fails to project or jumps across the map. */
  _splitAtSeams(t, n) {
    const i = [];
    let r = [], o = null;
    for (const s of t) {
      const a = this._proj(s), l = a && Number.isFinite(a[0]) && Number.isFinite(a[1]);
      (!l || o && (a[0] - o[0]) ** 2 + (a[1] - o[1]) ** 2 > n ** 2) && (r.length && i.push(r), r = []), l && r.push(s), o = l ? a : null;
    }
    return r.length && i.push(r), i;
  }
  // ── Internals ─────────────────────────────────────────────────────────────
  _topField() {
    for (let t = this._layers.length - 1; t >= 0; t--)
      if (this._layers[t].raster) return this._layers[t];
    return null;
  }
  /**
   * Repaint the raster canvas — the background image and the most recent
   * field layer — by inverting the projection at every pixel. Rasterises at
   * most RASTER_CAP px wide and lets the browser upscale, so the cost is
   * bounded whatever the display size.
   */
  _paintRaster() {
    const t = this._topField(), n = this._bgImageData;
    if (this._ctx.clearRect(0, 0, this._w, this._h), !t && !n) return;
    const i = Math.min(this._w, Qf), r = Math.round(i * (this._h / this._w)), o = this._w / i, s = this._h / r, a = document.createElement("canvas");
    a.width = i, a.height = r;
    const l = a.getContext("2d"), f = l.createImageData(i, r), c = f.data, u = t == null ? void 0 : t.raster, h = u ? u.alpha : 0, p = [0, 0, 0];
    for (let d = 0; d < r; d++)
      for (let b = 0; b < i; b++) {
        const g = this._invert((b + 0.5) * o, (d + 0.5) * s);
        if (!g) continue;
        const [y, v] = g, m = (d * i + b) * 4, w = u ? u.grid.sample(y, v) : NaN, S = !Number.isNaN(w) && u.colorAt(w, p);
        if (n) {
          const E = Math.round((y + 180) / 360 * (n.width - 1)), G = (Math.round((90 - v) / 180 * (n.height - 1)) * n.width + E) * 4;
          for (let _ = 0; _ < 3; _++)
            c[m + _] = S ? Math.round(p[_] * h + n.data[G + _] * (1 - h)) : n.data[G + _];
          c[m + 3] = 255;
        } else S && (c[m] = p[0], c[m + 1] = p[1], c[m + 2] = p[2], c[m + 3] = Math.round(h * 255));
      }
    l.putImageData(f, 0, 0), this._ctx.drawImage(a, 0, 0, this._w, this._h);
  }
  _onMove(t) {
    const n = this._topField();
    if (!n) return;
    const i = this._canvas.getBoundingClientRect(), r = t.clientX - i.left, o = t.clientY - i.top, s = this._invert(r, o), a = s ? n.raster.grid.sample(s[0], s[1]) : NaN;
    if (Number.isNaN(a)) {
      this._tip.style.display = "none";
      return;
    }
    const { name: l = null, units: f = null } = n.opts, c = rs(a, n.raster.step) + (f ? ` ${f}` : "");
    this._tip.textContent = `${l ? `${l}: ${c}` : c}
${Ui(s[1])}  ${Ii(s[0])}`, this._tip.style.display = "block";
    let u = r + 14, h = o - 8;
    const p = this._tip.offsetWidth, d = this._tip.offsetHeight;
    u + p > this._w && (u = r - p - 8), h + d > this._h && (h = o - d), h < 0 && (h = 4), this._tip.style.left = `${u}px`, this._tip.style.top = `${h}px`;
  }
}
function Xf(e, t, n, i) {
  const { levels: r = 8, cmap: o = null } = i, s = pr(e, t, n, { ...i, levels: r }), a = o ? ne(o) : null;
  return Qo(s).map(({ value: l, runs: f }) => ({
    runs: f,
    stroke: a ? `rgb(${a(Math.max(0, Math.min(1, s.norm.norm(l)))).join(",")})` : null
  }));
}
function $f(e, t, n, i, r) {
  const { cmap: o = "viridis", alpha: s = 0.85, vmin: a = null, vmax: l = null, levels: f = 12 } = r, c = qo(t, n, i), [u, h] = li(c.values, a, l), p = bn({ ...r, vmin: u, vmax: h }), d = ne(o), b = 10 ** (Math.floor(Math.log10(Math.abs(h - u) || 1)) - 2), g = Math.max(0, Math.min(1, s));
  if (e === "contourf") {
    const v = fi(f, p), m = Array.from(
      { length: v.length + 1 },
      (w, S) => hr(d, S, v.length + 1)
    );
    return {
      grid: c,
      step: b,
      alpha: g,
      colorAt(w, S) {
        const E = m[Ai(v, w)];
        return S[0] = E[0], S[1] = E[1], S[2] = E[2], !0;
      }
    };
  }
  const y = Yo(d);
  return {
    grid: c,
    step: b,
    alpha: g,
    colorAt(v, m) {
      const w = Math.round(Math.max(0, Math.min(1, p.norm(v))) * 255) * 3;
      return m[0] = y[w], m[1] = y[w + 1], m[2] = y[w + 2], !0;
    }
  };
}
function An(e, t, n) {
  const i = [], r = Math.floor((t - e) / n + 1e-9);
  for (let o = 0; o <= r; o++) i.push(e + o * n);
  return i[i.length - 1] < t - 1e-9 && i.push(t), i;
}
function Ri(e) {
  return !e || e === "-" || e === "solid" ? null : {
    "--": "6,4",
    dashed: "6,4",
    ":": "1,3",
    dotted: "1,3",
    "-.": "6,3,1,3",
    dashdot: "6,3,1,3"
  }[e] ?? e;
}
function tu(e, t) {
  if (e.length < 2) return e;
  const n = [e[0]];
  for (let i = 1; i < e.length; i++) {
    const r = Sl(e[i - 1], e[i]), o = vl(e[i - 1], e[i]) / Math.PI, s = Math.max(2, Math.ceil(t * o));
    for (let a = 1; a <= s; a++) n.push(r(a / s));
  }
  return n;
}
function Ao(e, t, n, i, r) {
  const [o, s] = t;
  if (r === "s") {
    const l = document.createElementNS(e, "rect");
    return l.setAttribute("x", String(o - n)), l.setAttribute("y", String(s - n)), l.setAttribute("width", String(n * 2)), l.setAttribute("height", String(n * 2)), l.setAttribute("fill", i), l;
  }
  if (r === "^" || r === "v") {
    const l = r === "^" ? -1 : 1, f = document.createElementNS(e, "polygon");
    return f.setAttribute(
      "points",
      `${o},${s + l * n} ${o - n},${s - l * n} ${o + n},${s - l * n}`
    ), f.setAttribute("fill", i), f;
  }
  if (r === "*") {
    const l = [];
    for (let c = 0; c < 10; c++) {
      const u = c % 2 === 0 ? n : n * 0.42, h = -Math.PI / 2 + c * Math.PI / 5;
      l.push(`${o + u * Math.cos(h)},${s + u * Math.sin(h)}`);
    }
    const f = document.createElementNS(e, "polygon");
    return f.setAttribute("points", l.join(" ")), f.setAttribute("fill", i), f;
  }
  if (r === "x" || r === "+") {
    const l = document.createElementNS(e, "path"), f = r === "x" ? `M${o - n},${s - n}L${o + n},${s + n}M${o + n},${s - n}L${o - n},${s + n}` : `M${o - n},${s}L${o + n},${s}M${o},${s - n}L${o},${s + n}`;
    return l.setAttribute("d", f), l.setAttribute("stroke", i), l.setAttribute("stroke-width", "2"), l.setAttribute("fill", "none"), l;
  }
  const a = document.createElementNS(e, "circle");
  return a.setAttribute("cx", String(o)), a.setAttribute("cy", String(s)), a.setAttribute("r", String(n)), a.setAttribute("fill", i), a;
}
const eu = 1145851988, nu = 1179406420;
async function mu(e) {
  const t = await oa(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  if (i += 4, r !== eu)
    throw new Error(`unpackField: unexpected magic 0x${r.toString(16)} (expected TPLD)`);
  const a = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const l = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const f = new Float32Array(t.slice(i, i + s * o * 4));
  i += s * o * 4;
  const c = n.getUint32(i, !0);
  i += 4;
  const u = JSON.parse(or(new Uint8Array(t, i, c)));
  return { lons: a, lats: l, field: f, nlon: o, nlat: s, ...u };
}
async function gu(e) {
  const t = await oa(e), n = new DataView(t);
  let i = 0;
  const r = n.getUint32(i, !0);
  i += 4, n.getUint32(i, !0), i += 4;
  const o = n.getUint32(i, !0);
  i += 4;
  const s = n.getUint32(i, !0);
  i += 4;
  const a = n.getUint32(i, !0);
  if (i += 4, r !== nu)
    throw new Error(`unpackFrames: unexpected magic 0x${r.toString(16)} (expected TPLF)`);
  const l = Array.from(new Float32Array(t.slice(i, i + o * 4)));
  i += o * 4;
  const f = Array.from(new Float32Array(t.slice(i, i + s * 4)));
  i += s * 4;
  const c = n.getUint32(i, !0);
  i += 4;
  const u = new Uint8Array(t, i, c), h = [];
  let p = 0;
  for (let m = 0; m < a; m++) {
    const w = u[p] | u[p + 1] << 8;
    p += 2, h.push(or(u.slice(p, p + w))), p += w;
  }
  i += c;
  const d = s * o, b = new Float32Array(t.slice(i, i + a * d * 4));
  i += a * d * 4;
  const g = n.getUint32(i, !0);
  i += 4;
  const y = JSON.parse(or(new Uint8Array(t, i, g))), v = Array.from({ length: a }, (m, w) => ({
    field: b.subarray(w * d, (w + 1) * d),
    coord_value: h[w],
    frame: w
  }));
  return { lons: l, lats: f, nlon: o, nlat: s, frames: v, ...y };
}
async function oa(e) {
  const t = typeof e == "string" ? (() => {
    const r = atob(e), o = new Uint8Array(r.length);
    for (let s = 0; s < r.length; s++) o[s] = r.charCodeAt(s);
    return o;
  })() : new Uint8Array(e.buffer ?? e), n = new DecompressionStream("gzip"), i = n.writable.getWriter();
  return i.write(t), i.close(), new Response(n.readable).arrayBuffer();
}
const or = (e) => new TextDecoder().decode(e);
async function bu(e, t = {}) {
  const { fromArrayBuffer: n } = await import("geotiff");
  let i;
  if (typeof e == "string") {
    const w = await fetch(e);
    if (!w.ok) throw new Error(`unpackGeoTiff: HTTP ${w.status} fetching ${e}`);
    i = await w.arrayBuffer();
  } else e instanceof Uint8Array ? i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength) : i = e;
  const o = await (await n(i)).getImage(), s = o.getWidth(), a = o.getHeight(), [l, f, c, u] = o.getBoundingBox(), p = (await o.readRasters({ interleave: !1 }))[0], d = o.getGDALNoData(), b = (c - l) / s, g = (u - f) / a, y = Array.from({ length: s }, (w, S) => l + (S + 0.5) * b), v = Array.from({ length: a }, (w, S) => u - (S + 0.5) * g), m = new Float32Array(a * s);
  for (let w = 0; w < m.length; w++) {
    const S = p[w];
    m[w] = d !== null && S === d ? NaN : S;
  }
  return {
    lons: y,
    lats: v,
    field: m,
    nlon: s,
    nlat: a,
    name: t.name || "geotiff",
    units: t.units || "",
    long_name: t.long_name || t.name || "GeoTIFF"
  };
}
const iu = {
  width: 220,
  height: 12,
  ticks: 5,
  orientation: "horizontal",
  position: "bottom",
  panel: !0,
  background: "rgba(0,0,0,0.65)",
  textColor: "#cbd5e1",
  fontSize: 11,
  scale: "linear",
  power: 2,
  linthresh: 1,
  levels: null,
  spacing: "uniform",
  format: null,
  label: ""
}, ru = {
  bottom: { bottom: "16px", left: "50%", transform: "translateX(-50%)" },
  top: { top: "16px", left: "50%", transform: "translateX(-50%)" },
  left: { left: "16px", top: "50%", transform: "translateY(-50%)" },
  right: { right: "16px", top: "50%", transform: "translateY(-50%)" }
};
class yu {
  constructor(t, n = {}) {
    if (this._el = typeof t == "string" ? document.querySelector(t) : t, !this._el) throw new Error("Colorbar: container element not found");
    this._opts = { ...iu }, this._el.classList.add("tp-colorbar"), this.update(n);
  }
  /** Re-render with any subset of the constructor options. */
  update(t = {}) {
    Object.assign(this._opts, t);
    const n = this._opts, i = n.vmin ?? (Array.isArray(n.levels) ? n.levels[0] : null), r = n.vmax ?? (Array.isArray(n.levels) ? n.levels[n.levels.length - 1] : null);
    if (n.cmap == null || i == null || r == null) return;
    const o = n.orientation === "vertical";
    Object.assign(this._el.style, {
      display: "inline-flex",
      flexDirection: o ? "row" : "column",
      alignItems: "center",
      gap: "5px",
      pointerEvents: "none",
      zIndex: "100",
      padding: n.panel ? "8px 14px" : "0",
      background: n.panel ? n.background : "transparent",
      borderRadius: n.panel ? "6px" : "0",
      border: n.panel ? "1px solid rgba(255,255,255,0.14)" : "none",
      font: `${n.fontSize}px/1.4 system-ui, sans-serif`,
      color: n.textColor
    }), n.position && Object.assign(this._el.style, { position: "fixed", ...ru[n.position] });
    const s = bn({ vmin: i, vmax: r, scale: n.scale, power: n.power, linthresh: n.linthresh }), a = n.levels == null ? ou(s) : su(s, n), l = ne(n.cmap);
    if (this._el.replaceChildren(this._bar(a, l, o), this._ticks(a, o)), n.label) {
      const f = document.createElement("div");
      f.className = "tp-colorbar-label", f.textContent = n.label, Object.assign(f.style, {
        whiteSpace: "nowrap",
        letterSpacing: "0.02em",
        textAlign: "center",
        writingMode: o ? "vertical-rl" : "horizontal-tb",
        transform: o ? "rotate(180deg)" : "none"
      }), this._el.appendChild(f);
    }
  }
  // The bar: position t along it shows the colour a value at t gets on the
  // map; a banded bar paints each band in its field colour.
  _bar(t, n, i) {
    const r = this._opts, o = document.createElement("canvas");
    o.width = i ? r.height : r.width, o.height = i ? r.width : r.height, Object.assign(o.style, { borderRadius: "3px", border: "1px solid rgba(255,255,255,0.18)" });
    const s = o.getContext("2d"), a = r.width, l = (f, c, u) => {
      s.fillStyle = `rgb(${u.join(",")})`, i ? s.fillRect(0, a - c, r.height, c - f) : s.fillRect(f, 0, c - f, r.height);
    };
    if (t.bands)
      for (const { from: f, to: c, k: u } of t.bands) l(f * a, c * a, hr(n, u, t.count));
    else
      for (let f = 0; f < a; f++) l(f, f + 1, n(f / (a - 1)));
    return o;
  }
  _ticks(t, n) {
    const i = this._opts, { lo: r, hi: o } = t, s = (Array.isArray(i.ticks) ? i.ticks : this._autoTicks(i.ticks, t)).filter((c) => c >= r - 1e-9 * (o - r) && c <= o + 1e-9 * (o - r)), a = Xr(i.format, i.scale === "log" ? null : Co(s)), l = document.createElement("div");
    l.className = "tp-colorbar-ticks", Object.assign(l.style, {
      position: "relative",
      fontSize: `${i.fontSize - 1}px`,
      fontVariantNumeric: "tabular-nums",
      ...n ? { height: `${i.width}px` } : { width: `${i.width}px` }
    });
    const f = document.createElement("div");
    Object.assign(f.style, { display: "grid", visibility: "hidden" }), l.appendChild(f);
    for (const c of s) {
      const u = a(c), h = document.createElement("span");
      h.textContent = u, h.style.gridArea = "1 / 1", f.appendChild(h);
      const p = document.createElement("span");
      p.textContent = u;
      const d = `${(Math.max(0, Math.min(1, t.pos(c))) * 100).toFixed(3)}%`;
      Object.assign(p.style, n ? { position: "absolute", left: "0", bottom: d, transform: "translateY(50%)", whiteSpace: "nowrap" } : { position: "absolute", top: "0", left: d, transform: "translateX(-50%)", whiteSpace: "nowrap" }), l.appendChild(p);
    }
    return l;
  }
  _autoTicks(t, n) {
    if (n.edges) {
      const i = this._opts, r = Xr(i.format, Co(n.edges)), o = Math.max(...n.edges.map((l) => r(l).length)), s = i.orientation === "vertical" ? i.fontSize * 1.5 : (i.fontSize - 1) * 0.62 * o + 8, a = Math.ceil(n.edges.length / Math.max(2, Math.floor(i.width / s)));
      return n.edges.filter((l, f) => f % a === 0);
    }
    return this._opts.scale === "log" ? el(n.lo, n.hi) : tl(n.lo, n.hi, t);
  }
  dispose() {
    this._el.replaceChildren(), this._el.classList.remove("tp-colorbar");
  }
}
function ou(e) {
  return { lo: Math.min(e.vmin, e.vmax), hi: Math.max(e.vmin, e.vmax), pos: e.norm, edges: null, bands: null };
}
function su(e, { levels: t, spacing: n, scale: i, power: r, linthresh: o }) {
  if (n !== "uniform" && n !== "proportional")
    throw new Error(`Colorbar: spacing must be 'uniform' or 'proportional', got "${n}"`);
  const s = fi(t, e), a = Hc(t, e), l = a.length - 1, f = a[0], c = a[l], u = n === "proportional" ? bn({ vmin: f, vmax: c, scale: i, power: r, linthresh: o }).norm : (p) => {
    if (p <= f) return 0;
    const d = Math.min(l - 1, Ai(a, p) - 1);
    return (d + (p - a[d]) / (a[d + 1] - a[d])) / l;
  }, h = a.slice(0, l).map((p, d) => ({
    from: u(p),
    to: u(a[d + 1]),
    k: Ai(s, (p + a[d + 1]) / 2)
  }));
  return { lo: f, hi: c, pos: u, edges: a, bands: h, count: s.length + 1 };
}
function Co(e) {
  const t = e.slice(1).map((n, i) => n - e[i]).filter((n) => n > 0);
  return t.length ? Math.min(...t) : null;
}
const au = {
  label: "Forecast time",
  // accessible name of the slider
  position: "bottom-left",
  // 'bottom-left' | 'bottom' | 'top-left' | null (inline)
  background: "rgba(0,0,0,0.65)",
  textColor: "#e2e8f0",
  accent: "#60a5fa",
  width: "18rem"
}, cu = {
  "bottom-left": { left: "1rem", bottom: "1rem" },
  bottom: { left: "50%", bottom: "1rem", transform: "translateX(-50%)" },
  "top-left": { left: "1rem", top: "1rem" }
};
var hn, Re, ue, Bt, Te, dn, pn, sr;
class wu {
  constructor(t, n, i = {}) {
    Q(this, pn);
    Q(this, hn);
    Q(this, Re);
    Q(this, ue);
    Q(this, Bt);
    Q(this, Te);
    Q(this, dn);
    const r = typeof t == "string" ? document.querySelector(t) : t;
    if (!r) throw new Error("AnimationControls: container element not found");
    const o = { ...au, ...i };
    $(this, hn, n), $(this, Re, r), r.classList.add("tp-anim-controls"), Object.assign(r.style, {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0.4rem 0.6rem",
      width: o.width,
      padding: "0.5rem 0.7rem",
      borderRadius: "8px",
      background: o.background,
      color: o.textColor,
      border: "1px solid rgba(255,255,255,0.14)",
      font: "0.8rem/1.3 system-ui, sans-serif",
      zIndex: "120"
    }), o.position && Object.assign(r.style, { position: "fixed", ...cu[o.position] }), r.innerHTML = `
      <button type="button" class="tp-anim-toggle"></button>
      <input type="range" class="tp-anim-slider" min="0" max="${n.length - 1}" step="1"
             aria-label="${be(o.label)}">
      <span class="tp-anim-readout" aria-hidden="true"></span>`, $(this, ue, r.querySelector(".tp-anim-toggle")), $(this, Bt, r.querySelector(".tp-anim-slider")), $(this, Te, r.querySelector(".tp-anim-readout")), Object.assign(x(this, ue).style, {
      font: "inherit",
      color: "inherit",
      cursor: "pointer",
      minWidth: "4.2rem",
      padding: "0.15rem 0.6rem",
      borderRadius: "4px",
      background: "rgba(255,255,255,0.12)",
      border: "1px solid rgba(255,255,255,0.25)"
    }), Object.assign(x(this, Bt).style, { flex: "1", minWidth: "6rem", accentColor: o.accent, cursor: "pointer" }), Object.assign(x(this, Te).style, { flexBasis: "100%", fontVariantNumeric: "tabular-nums" }), x(this, ue).addEventListener("click", () => n.toggle()), x(this, Bt).addEventListener("input", () => {
      const s = Number(x(this, Bt).value);
      n.pause(), n.seek(s);
    }), matchMedia("(prefers-reduced-motion: reduce)").matches && n.pause(), $(this, dn, n.subscribe(() => it(this, pn, sr).call(this))), it(this, pn, sr).call(this);
  }
  dispose() {
    x(this, dn).call(this), x(this, Re).replaceChildren(), x(this, Re).classList.remove("tp-anim-controls");
  }
}
hn = new WeakMap(), Re = new WeakMap(), ue = new WeakMap(), Bt = new WeakMap(), Te = new WeakMap(), dn = new WeakMap(), pn = new WeakSet(), sr = function() {
  const t = x(this, hn), n = t.labels[t.frame] ?? "";
  x(this, ue).textContent = t.playing ? "Pause" : "Play", x(this, Bt).value = String(t.frame), x(this, Bt).setAttribute("aria-valuetext", n), x(this, Te).textContent = n;
};
export {
  wu as AnimationControls,
  Wf as BarbLayer,
  yu as Colorbar,
  uu as ColormapGroups,
  yi as Colormaps,
  Br as ContourLayer,
  Qr as FEATURE_URLS,
  hu as Features,
  vi as FieldLayer,
  pu as GeoMap,
  du as GeoSphere,
  Kf as PROJECTION_NAMES,
  Yf as QuiverLayer,
  is as createAnimation,
  es as featureUrl,
  Lc as fieldExtent,
  bn as makeNorm,
  ne as resolveColormap,
  mu as unpackField,
  gu as unpackFrames,
  bu as unpackGeoTiff
};
