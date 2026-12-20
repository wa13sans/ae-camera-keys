/*
AE Camera Keys Free Use License 1.0
Copyright (c) 2026 wa13sans. All rights reserved.

1. Scope
This license covers AE Camera Keys, including its source code, scripts and
accompanying materials distributed under these terms (the Software).

2. Free use and unchanged redistribution
You may use the Software as supplied, without charge, for personal,
educational or commercial projects. You may distribute unchanged copies
without charge if you retain the copyright notice and full license. The
complete license embedded in the standalone JSX satisfies this requirement.

3. Sale and paid access
You may not sell, resell, rent, or charge any fee for access to or distribution
of the Software. You may not include it as a paid product or as a benefit of a
paid bundle, subscription, membership, course, or other service.

4. Modification and derivative versions
Without prior written permission from the copyright holder, you may not
modify or adapt the Software or create or distribute modified or derivative
versions. This includes changes to the code, name or interface, translations
of the Software, and ports. The restriction applies even if the changes are
made privately or the resulting version is distributed free of charge.

5. Creative work
You may sell, license, or deliver videos, motion graphics and other original
work made with the Software. The copyright holder claims no rights over that
work. Distribution of the Software itself remains subject to this license.

6. Rights and warranty
Rights not expressly granted are reserved. Rights to view and fork granted by
GitHub's terms and rights available independently under applicable law
remain unaffected. Permission under this license ends if
you violate its terms. To the extent permitted by applicable law, the Software
is provided as is, without warranty, and its copyright holder is not liable
for claims or damages arising from use of the Software.

The English text above governs. The Korean text below summarizes these terms.

무료 사용 조건
개인·교육·상업 프로젝트에서 스크립트를 무료로 사용할 수 있습니다.
저작권 표시와 라이선스 전문을 유지한 원본은 무료로 재배포할 수 있습니다.
스크립트 판매, 유료 배포, 유료 번들·구독·강의에 포함하는 행위를 금지합니다.
저작권자의 사전 서면 허락 없이 코드·이름·UI를 수정하거나, 다른 언어·플랫폼용
버전을 만들거나, 변형본을 배포하는 행위를 금지합니다. 개인용 수정도 포함됩니다.
스크립트로 만든 영상·모션그래픽은 유료로 납품하거나 판매할 수 있습니다.
*/

(function (host) {
    var TITLE = "AE Camera Keys", EPS = 0.000001;
    function fail(message) { throw new Error(message); }
    function num(raw, label, lo, hi, integer) {
        var n = Number(raw);
        if (!/^\s*(\d+(\.\d*)?|\.\d+)\s*$/.test(String(raw)) ||
                !isFinite(n) || n < lo || n > hi || (integer && n !== Math.floor(n))) {
            fail(label + " 입력 범위 " + lo + " ~ " + hi + (integer ? " (정수)" : ""));
        }
        return n;
    }
    function compNow() {
        var c = app.project && app.project.activeItem;
        if (!(c instanceof CompItem)) fail("작업할 컴포지션을 먼저 열어 주세요.");
        return c;
    }
    function edit(label, action) {
        app.beginUndoGroup(TITLE + " / " + label);
        try { return action(); }
        catch (error) { fail(error.toString() + "\n일부만 적용됐다면 Ctrl+Z / Cmd+Z로 되돌리세요."); }
        finally { app.endUndoGroup(); }
    }
    function isCam(layer) { return layer && layer.matchName === "ADBE Camera Layer"; }
    function has3D(c) {
        for (var i = 1; i <= c.numLayers; i++) {
            var layer = c.layer(i);
            if (layer instanceof AVLayer && layer.threeDLayer && !layer.nullLayer &&
                    layer.activeAtTime(c.time)) return true;
        }
        return false;
    }
    function camera(c) {
        var cam = c.activeCamera, selected = c.selectedLayers;
        for (var i = 0; i < selected.length; i++) {
            if (isCam(selected[i])) {
                if (!cam || cam.index !== selected[i].index)
                    fail("선택한 카메라가 비활성 상태입니다. Active Camera를 확인하세요.");
            }
        }
        if (!cam) fail("활성 카메라가 없습니다. 먼저 카메라 만들기를 누르세요.");
        if (cam.locked) fail("카메라 레이어의 잠금을 해제하세요.");
        return cam;
    }
    function createCamera(c) {
        for (var i = 1; i <= c.numLayers; i++) {
            if (isCam(c.layer(i))) fail("이미 카메라가 있습니다. 사용할 카메라를 활성화하세요.");
        }
        return edit("카메라 만들기", function () {
            var cam = c.layers.addCamera("Camera Keys 01", [c.width / 2, c.height / 2]);
            cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
            cam.startTime = 0;
            cam.inPoint = 0;
            cam.outPoint = c.duration;
            var zoom = cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").value;
            cam.property("ADBE Transform Group").property("ADBE Position")
                .setValue([c.width / 2, c.height / 2, -zoom]);
            cam.selected = true;
            return "One-Node 카메라 생성 완료";
        });
    }
    function channels(cam, task) {
        var tr = cam.property("ADBE Transform Group"), list = [];
        function use(p, label, delta, ratio) {
            if (!p || !p.canVaryOverTime) fail(label + "에 키를 만들 수 없습니다.");
            if (p.isSeparationLeader && p.dimensionsSeparated)
                fail("분리된 Position은 지원하지 않습니다. Separate Dimensions를 확인하세요.");
            if (p.canSetExpression && p.expressionEnabled) fail(label + "에 Expression이 켜져 있습니다.");
            list.push({p:p, label:label, delta:delta, ratio:ratio});
        }
        if (task.xyz || task.pose) {
            if (cam.autoOrient === AutoOrientType.ALONG_PATH)
                fail("경로를 향하는 카메라입니다. Auto-Orient 설정을 확인하세요.");
            use(tr.property("ADBE Position"), "Position", task.xyz);
            if (cam.autoOrient === AutoOrientType.CAMERA_OR_POINT_OF_INTEREST)
                use(tr.property("ADBE Anchor Point"), "Point of Interest", task.xyz);
        }
        if (task.roll || task.pose) use(tr.property("ADBE Rotate Z"), "Z Rotation", task.roll);
        if (task.zoom || task.pose)
            use(cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom"), "Zoom", null, task.zoom);
        return list;
    }
    function destination(channel, v) {
        var d = channel.delta, p = channel.p;
        if (p.isSpatial) return d ? [v[0]+d[0], v[1]+d[1], v[2]+d[2]] : v;
        var n = channel.ratio ? v * channel.ratio : v + (d || 0);
        if (!isFinite(n) || (p.hasMin && n < p.minValue) || (p.hasMax && n > p.maxValue))
            fail(channel.label + " 범위를 벗어납니다. 변화량을 줄여 주세요.");
        return n;
    }
    // Append only. Capture the incoming side before AE recalculates automatic handles.
    function prepare(ch, start) {
        var p = ch.p, k = p.numKeys;
        if (k && p.keyTime(k) > start + EPS)
            fail(ch.label + "에 이후 키가 있습니다. 마지막 키로 이동한 뒤 실행하세요.");
        ch.existing = k && Math.abs(p.keyTime(k)-start) < EPS;
        ch.from = p.valueAtTime(start, true);
        ch.to = destination(ch, ch.from);
        if (ch.existing) {
            ch.input = p.keyInInterpolationType(k);
            ch.inEase = p.keyInTemporalEase(k);
            if (p.isSpatial) ch.tangent = p.keyInSpatialTangent(k);
        }
    }
    function shape(p, k, strength, previous) {
        var zero = [0,0,0], linear = KeyframeInterpolationType.LINEAR;
        var bezier = KeyframeInterpolationType.BEZIER, mode = strength ? bezier : linear;
        var incoming = previous ? previous.input : mode;
        if (p.isSpatial) {
            p.setSpatialAutoBezierAtKey(k, false);
            p.setSpatialContinuousAtKey(k, false);
            p.setSpatialTangentsAtKey(k, previous ? previous.tangent : zero, zero);
        }
        p.setTemporalAutoBezierAtKey(k, false);
        p.setTemporalContinuousAtKey(k, false);
        p.setInterpolationTypeAtKey(k, incoming, mode);
        if (strength || incoming === bezier) {
            var ease = [new KeyframeEase(0, strength || 33.333)];
            p.setTemporalEaseAtKey(k, previous ? previous.inEase : ease, ease);
            p.setInterpolationTypeAtKey(k, incoming, mode);
        }
    }
    function applyTask(c, task, frames, strength, advance) {
        var cam = camera(c), start = c.time, end = start + frames * c.frameDuration;
        if (start < 0 || end >= c.duration-EPS || end >= cam.outPoint-EPS)
            fail("카메라 또는 컴포지션 끝을 넘습니다. 길이를 줄여 주세요.");
        if (frames) {
            for (var h = 1; h < cam.index; h++) {
                var above = c.layer(h);
                if (isCam(above) && above.enabled && above.inPoint <= end + EPS && above.outPoint > start)
                    fail("이 구간에서 위쪽 카메라로 전환됩니다. 길이를 줄여 주세요.");
            }
        }
        var list = channels(cam, task), i, changed = false;
        for (i = 0; i < list.length; i++) {
            prepare(list[i], start);
            if (!list[i].existing || frames) changed = true;
        }
        if (!changed) return "현재 프레임에 이미 키가 있습니다.";
        return edit(task.label, function () {
            for (var j = 0; j < list.length; j++) {
                var ch = list[j], p = ch.p;
                if (!ch.existing) p.setValueAtTime(start, ch.from);
                if (frames) p.setValueAtTime(end, ch.to);
                if (frames || !ch.existing)
                    shape(p, p.nearestKeyIndex(start), strength, ch.existing ? ch : null);
                if (frames) shape(p, p.nearestKeyIndex(end), strength, null);
            }
            if (advance && frames) c.time = end;
            return task.label + (frames ? "  ·  " + frames + " f" : "") + "  /  " + cam.name;
        });
    }

    function build() {
        var docked = host instanceof Panel;
        var w = docked ? host : new Window("palette", TITLE, undefined, {resizeable:true});
        w.orientation = "column";
        w.alignChildren = ["fill","top"];
        w.spacing = 7;
        w.margins = 12;
        function row(parent) {
            var g = parent.add("group");
            g.orientation = "row";
            g.alignChildren = ["fill","center"];
            g.spacing = 5;
            return g;
        }
        function box(text) {
            var b = w.add("panel", undefined, text);
            b.alignChildren = ["fill","top"];
            b.margins = [10,16,10,10];
            b.spacing = 5;
            return b;
        }
        function field(g, value, unit, name) {
            var t = g.add("edittext", undefined, value, {name:name});
            t.characters = 4;
            t.alignment = ["left","center"];
            if (unit) g.add("statictext", undefined, unit).alignment = ["left","center"];
            return t;
        }
        function button(g, text, name, tip, fn) {
            var b = g.add("button", undefined, text, {name:name});
            b.helpTip = tip;
            if (name === "left" || name === "right" || name === "up" || name === "down")
                b.preferredSize.width = 58;
            b.onClick = function () {
                try {
                    var c = compNow(), message = fn(c);
                    status.text = message + "\n" + (has3D(c) ? "U 키로 카메라 키프레임 확인" : "3D 레이어(큐브)와 Active Camera 확인");
                    status.helpTip = status.text;
                } catch (e) {
                    status.text = "적용 안 됨  /  " + text;
                    alert(e.message || e.toString(), TITLE);
                }
            };
            return b;
        }
        var head = row(w);
        head.add("statictext", undefined, "CAMERA KEYS").alignment = ["left","center"];
        head.add("statictext", undefined, "1.0.0  BETA").alignment = ["right","center"];
        var top = row(w);
        button(top, "카메라 만들기", "create", "컴포지션 중앙에 One-Node 카메라 추가", createCamera);
        button(top, "현재 구도 키", "pose", "위치 · 관심 지점(투 노드) · Z 회전 · 줌에 현재 값 기록", function (c) {
            return applyTask(c, {pose:true,label:"구도 기록"}, 0, 0, false);
        });
        var timing = box("01    타이밍  /  Timing"), a = row(timing);
        var duration = field(a, "12", "f", "frames");
        var easing = a.add("dropdownlist", undefined, ["부드럽게  ·  55%", "강하게  ·  80%", "Easy Ease  ·  33%", "일정하게  ·  Linear"], {name:"easing"});
        easing.selection = 0;
        var music = row(timing), bpm = field(music, "120", "BPM", "bpm");
        var beats = music.add("dropdownlist", undefined, ["½ 박", "1 박", "2 박", "4 박"], {name:"beats"});
        beats.selection = 1;
        button(music, "박자 → f", "sync", "선택한 박자 길이를 현재 FPS 기준 프레임으로 반올림", function (c) {
            var tempo = num(bpm.text, "BPM", 1, 999, false);
            var frames = Math.max(1, Math.round(60*[0.5,1,2,4][beats.selection.index]/tempo/c.frameDuration));
            duration.text = String(frames);
            return "박자 적용  ·  " + frames + " f  /  " + c.frameRate.toFixed(2) + " fps";
        });
        var advance = timing.add("checkbox", undefined, "적용 후 끝 프레임으로 이동", {name:"advance"});
        advance.value = true;
        function move(g, text, name, tip, getTask) {
            button(g, text, name, tip, function (c) {
                var task = getTask();
                task.label = text;
                return applyTask(c, task, num(duration.text, "프레임", 1, 1000000, true),
                    [55,80,33.333,0][easing.selection.index], advance.value);
            });
        }
        var motion = box("02    카메라 이동  /  Position");
        var x = row(motion);
        x.add("statictext", undefined, "거리").alignment = ["left","center"];
        var dist = field(x, "200", "px", "distance");
        x.add("statictext", undefined, "Position 축");
        function axis(g, label, name, index, sign) {
            move(g, label, name, "Position " + "XYZ".charAt(index) + (sign > 0 ? "+" : "-") +
                "  ·  부모가 있으면 부모 좌표계", function () {
                var v = [0,0,0];
                v[index] = sign*num(dist.text, "거리", 0.01, 100000, false);
                return {xyz:v};
            });
        }
        var z = row(motion);
        axis(z, "전진  +Z", "push", 2, 1);
        axis(z, "후진  -Z", "pull", 2, -1);
        var xy = row(motion);
        axis(xy, "← 좌", "left", 0, -1);
        axis(xy, "우 →", "right", 0, 1);
        axis(xy, "↑ 위", "up", 1, -1);
        axis(xy, "↓ 아래", "down", 1, 1);
        var lens = box("03    회전과 줌  /  Roll & Zoom");
        var r = row(lens), roll = field(r, "5", "°", "degrees");
        move(r, "회전 −", "ccw", "Z Rotation 감소", function () {
            return {roll:-num(roll.text, "회전", 0.01, 3600, false)};
        });
        move(r, "회전 ＋", "cw", "Z Rotation 증가", function () {
            return {roll:num(roll.text, "회전", 0.01, 3600, false)};
        });
        var l = row(lens), zoom = field(l, "15", "%", "percent");
        function factor() { return 1 + num(zoom.text, "줌", 0.01, 1000, false)/100; }
        move(l, "줌 아웃", "zoomOut", "Zoom ÷ 배율  ·  같은 양의 줌 인을 되돌림", function () { return {zoom:1/factor()}; });
        move(l, "줌 인", "zoomIn", "Zoom × 배율  ·  위치는 그대로", function () { return {zoom:factor()}; });
        var status = w.add("statictext", undefined, "3D 레이어의 큐브를 켜세요.\n카메라를 만들고 이동 버튼을 누르세요.", {multiline:true,name:"status"});
        status.preferredSize = [270,40];
        w.layout.layout(true);
        w.minimumSize = [310, 465];
        w.onResizing = w.onResize = function () { this.layout.resize(); };
        if (!docked) { w.center(); w.show(); }
        else w.layout.resize();
        return w;
    }
    return build();
})(this);
