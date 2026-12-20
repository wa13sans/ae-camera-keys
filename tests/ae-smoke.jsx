/* AE Camera Keys integration test. Run only in an empty, unsaved AE project.
   The report is written next to this file if scripting file access is enabled. */
(function () {
    var folder = File($.fileName).parent;
    var log = [], c = null, panel = null, message = "";
    function alert(text) { message = String(text); }
    function check(ok, name) {
        if (!ok) throw new Error(name + " / " + message);
        log.push("OK " + name);
    }
    function click(name, blocked) {
        message = "";
        panel.findElement(name).onClick();
        check(blocked ? message.indexOf(blocked) >= 0 : !message, name + (blocked ? " blocked" : ""));
    }
    function approx(x,y) { return Math.abs(x-y)<0.001; }
    try {
        if (!app.project || app.project.file || app.project.numItems) throw new Error("Use an empty project");
        log.push("After Effects " + app.version);
        var source = File(folder.parent.fsName + "/AE_Camera_Keys.jsx");
        source.encoding = "UTF-8";
        if (!source.open("r")) throw new Error("Missing panel file");
        var script = source.read();
        source.close();
        panel = eval(script);
        check(panel instanceof Window, "floating panel " + panel.size.width + "x" + panel.size.height);
        c = app.project.items.addComp("Camera Keys test",1920,1080,1,8,30);
        c.openInViewer();
        var subject = c.layers.addText("Test");
        subject.threeDLayer = true;
        click("create");
        var cam = c.activeCamera, tr = cam.property("ADBE Transform Group");
        var p = tr.property("ADBE Position"), z = cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom");
        var origZ = z.value;
        check(cam.autoOrient===AutoOrientType.NO_AUTO_ORIENT && approx(p.value[2],-origZ),"front camera");
        click("create","이미");
        click("sync");
        check(panel.findElement("frames").text==="15","120 BPM at 30 fps");
        click("push");
        check(p.numKeys===2 && approx(p.keyValue(2)[2],200-origZ) && approx(c.time,0.5),"push 200 & advance");
        check(approx(p.keyInTemporalEase(2)[0].influence,55),"55 percent ease");
        var midway = p.valueAtTime(0.25,true);
        panel.findElement("easing").selection = 3;
        click("right");
        check(p.numKeys===3 && approx(p.keyValue(3)[0],1160),"shared endpoint");
        check(approx(p.valueAtTime(0.25,true)[2],midway[2]) && approx(p.valueAtTime(0.75,true)[2],200-origZ),"straight corner");
        check(p.keyOutInterpolationType(2)===KeyframeInterpolationType.LINEAR && approx(p.keyInTemporalEase(2)[0].influence,55),"mixed easing");
        panel.findElement("easing").selection = 1;
        click("cw");
        check(approx(tr.property("ADBE Rotate Z").value,5),"roll");
        click("zoomIn");
        check(approx(z.value,origZ*1.15),"lens zoom");
        click("zoomOut");
        check(approx(z.value,origZ),"inverse zoom");
        click("pose");
        check(approx(p.keyTime(p.numKeys),2.5),"pose");
        c.time = 0;
        click("left","이후 키");
        check(p.numKeys===4,"future keys protected");
        c.time = 7.5;
        click("pull","끝");
        cam.selected = false;
        var two = c.layers.addCamera("Two node",[960,540]);
        two.autoOrient = AutoOrientType.CAMERA_OR_POINT_OF_INTEREST;
        c.time = 0;
        var t = two.property("ADBE Transform Group"), poi=t.property("ADBE Anchor Point"), pos=t.property("ADBE Position");
        var eye = pos.value[1], target = poi.value[1];
        panel.findElement("easing").selection = 2;
        click("up");
        check(approx(pos.value[1],eye-200) && approx(poi.value[1],target-200),"two node parallel move");
        poi.expression = "value";
        click("down","Expression");
        check(pos.numKeys===2,"atomic preflight");
        poi.expression = "";
        two.locked = true;
        click("down","잠금");
        two.locked = false;
        panel.findElement("advance").value = false;
        click("down");
        check(approx(c.time,0.5),"no advance");
        click("zoomIn");
        click("ccw");
        check(approx(t.property("ADBE Rotate Z").keyTime(2),pos.keyTime(3)),"simultaneous zoom, roll and translation");
        c.time = 1;
        pos.dimensionsSeparated = true;
        click("left","Separate Dimensions");
        pos.dimensionsSeparated = false;
        panel.findElement("frames").text = "1.1";
        click("left","정수");
        panel.findElement("frames").text = "12";
        panel.findElement("bpm").text = "0";
        click("sync","BPM");
        c.frameRate = 24000/1001;
        panel.findElement("bpm").text = "120";
        click("sync");
        check(panel.findElement("frames").text === "12","fractional FPS rounding");
        c.time = 3;
        var upper = c.layers.addCamera("Cut",[960,540]);
        upper.inPoint = 3.25;
        upper.selected = false;
        two.selected = true;
        click("left","전환");
        two.selected = false;
        upper.selected = true;
        click("left","비활성");
        log.push("PASS");
    } catch (err) {
        log.push("FAIL line " + err.line + ": " + err.toString());
    } finally {
        if (panel && panel instanceof Window) panel.close();
        if (c) c.remove();
        var report = File(folder.fsName + "/ae-results.txt");
        report.encoding = "UTF-8";
        if (report.open("w")) { report.write(log.join("\n")); report.close(); }
        else $.writeln(log.join("\n"));
    }
})();
