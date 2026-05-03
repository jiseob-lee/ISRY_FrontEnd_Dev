/************************************************
 * @파일명 : OrganizationDetailManage1_2.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 2. 7. 오후 5:54:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDsList2 = app.lookup("dsList2");
    var grp2 = app.lookup("grp2");
    var subSave = app.lookup("subSave");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus != "save") {
                if (voDsList2.getRowCount() > 1) {
                    voDsList.insertRowData(0, true, voDsList2.getRowData(1));
                    voDsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
                } else
                    voDsList.insertRowData(0, true, voDsList2.getRowData(0));
            } else {
                voDsList.updateRow(0, voDsList2.getRowData(1));
                voDsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            }
            getFiles();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            //            console.log("dsList : ", voDsList.getRowDataRanged());
            //            console.log("dsList2 : ", voDsList2.getRowDataRanged());
            //            console.log("dmParam : ", app.lookup("dmParam").getDatas());
            util.Control.redraw(app, "grp7");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    var voDmParam = app.lookup("dmParam");
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var subSave = app.lookup("subSave");
            if (subSave.getMetadata("OFFCS_SGNNG_NO"))
                voDmParam.setValue("OFFCS_SGNNG_NO", subSave.getMetadata("OFFCS_SGNNG_NO"));
            doList("save");
        }
    });
}

function getFiles() {
    
    app.lookup("cmnsinglefileupload1").removeAllFiles();
    app.lookup("cmnsinglefileupload2").removeAllFiles();
    app.lookup("cmnsinglefileupload3").removeAllFiles();
    app.lookup("cmnsinglefileupload4").removeAllFiles();
    
    app.lookup("cmnsinglefileupload1").getFiles();
    app.lookup("cmnsinglefileupload2").getFiles();
    app.lookup("cmnsinglefileupload3").getFiles();
    app.lookup("cmnsinglefileupload4").getFiles();
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var voDmParam = app.lookup("dmParam");
    var voInitValue = app.getHostProperty("initValue");
    
    voDmParam.setValue("OFFCS_SGNNG_NO", voInitValue["OFFCS_SGNNG_NO"]);
    //    voDmParam.setValue("OFFCS_SGNNG_NO", '1');
    voDmParam.setValue("INST_NO", voInitValue["INST_NO"]);
    voDmParam.setValue("OFFCS_SGNNG_SE_CD", voInitValue["OFFCS_SGNNG_SE_CD"]);
    
    doList();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    
    app.close();
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //    if (!util.Grid.isModified(app, "grp2", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp2")) return false;
    
    if (app.lookup("dsList").getValue(0, "USE_YN") != '' ||
        !app.lookup("cmnsinglefileupload1").isFileModified()) {
        util.Msg.alert(app, "WRN-M014", null, function() {}, "경고");
        return;
    }
    
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload1");
    
    cmnsinglefileupload.send(doSave);
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    var voDsList = app.lookup("dsList");
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    
    if (voDsList.getValue(0, "SLNG_CNT") != 0) {
        util.Msg.alert(app, "INF-M000", "사용이력이 있는 직인/서명은 삭제 할 수 없습니다.");
        return false;
    }
    if (voDsList.getValue(0, "USE_YN") != 'N') {
        util.Msg.alert(app, "INF-M000", "새로운 직인/서명을 등록 후 삭제가능합니다.");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        voDsList.setRowState(0, cpr.data.tabledata.RowState.DELETED);
        doSave();
        
    }, function() {}, "삭제확인");
}

/*
 * 이미지에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onImg1Click(e) {
    var voDsList2 = app.lookup("dsList2");
    
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
    
    var rowIdx = cmnsinglefileupload2.getBindContext()["rowIndex"];
    
    if (rowIdx <= 0)
        return;
    cmnsinglefileupload2.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx - 1));
    cmnsinglefileupload3.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx));
    cmnsinglefileupload4.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx + 1));
    
    getFiles();
}

/*
 * 이미지에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onImg2Click2(e) {
    var voDsList2 = app.lookup("dsList2");
    
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
    
    var rowIdx = cmnsinglefileupload4.getBindContext()["rowIndex"];
    
    if (rowIdx >= voDsList2.getRowCount() - 1)
        return;
    cmnsinglefileupload2.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx - 1));
    cmnsinglefileupload3.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx));
    cmnsinglefileupload4.setBindContext(new cpr.bind.DataRowContext(voDsList2, rowIdx + 1));
    
    getFiles();
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload1FileChange2(e) {
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer1");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileChange(e) {
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer2");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile, false);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload3FileChange(e) {
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer3");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile, false);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload4FileChange(e) {
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer4");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile, false);
    
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp6Click(e) {
    var grp6 = e.control;
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    var voDsList = app.lookup("dsList");
    var voDsList2 = app.lookup("dsList2");
    
    var row = cmnsinglefileupload3.getBindContext()["rowIndex"];
    
    //    console.log(cmnsinglefileupload3.getBindContext());
    //    console.log(row);
    
    if (row < voDsList2.getRowCount()) {
        voDsList.updateRow(0, voDsList2.getRowData(row));
        voDsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        app.lookup("cmnsinglefileupload1").removeAllFiles();
        app.lookup("cmnsinglefileupload1").getFiles();
    }
    //        console.log("dsList : ", voDsList.getRowDataRanged());
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp8Click(e) {
    var grp8 = e.control;
    var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
    var voDsList = app.lookup("dsList");
    var voDsList2 = app.lookup("dsList2");
    
    var row = cmnsinglefileupload4.getBindContext()["rowIndex"];
    
    //    console.log(cmnsinglefileupload4.getBindContext());
    //    console.log(row);
    
    if (row < voDsList2.getRowCount()) {
        voDsList.updateRow(0, voDsList2.getRowData(row));
        voDsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        app.lookup("cmnsinglefileupload1").removeAllFiles();
        app.lookup("cmnsinglefileupload1").getFiles();
    }
    //        console.log("dsList : ", voDsList.getRowDataRanged());
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp5Click(e) {
    var grp5 = e.control;
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var voDsList = app.lookup("dsList");
    var voDsList2 = app.lookup("dsList2");
    
    var row = cmnsinglefileupload2.getBindContext()["rowIndex"];
    
    //    console.log(cmnsinglefileupload2.getBindContext());
    //    console.log(row);
    
    if (row < voDsList2.getRowCount()) {
        voDsList.updateRow(0, voDsList2.getRowData(row));
        app.lookup("cmnsinglefileupload1").removeAllFiles();
        app.lookup("cmnsinglefileupload1").getFiles();
        if (row != 0) {
            voDsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        } else if (row == 0) {
            voDsList.setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
        }
    }
    //        console.log("dsList : ", voDsList.getRowDataRanged());
}