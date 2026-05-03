/************************************************
 * @파일명 : managementReportDetail.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 3. 8. 오후 2:31:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

var modifyAuth = false;
var aprvAuth = false;

var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            
            //첨부 파일 조회
            app.lookup("cmnMultifileupload").getFiles();
            
            // TODO 권한 처리 필요
            app.lookup("grpBoardDtl").redraw();
            
            setDtlCrud("READ");
            
        }
        
    });
};

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doDtlSave(psStatus) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
        if (pbSuccess) {
            
            // 저장여부
            isSave = true;
            
            // 삭제시 재조회
            if (psStatus == "DELETE") {
                
                var voHostApp = app.getHostAppInstance();
                if (voHostApp.hasAppMethod("selectMdiItem")) {
                    voHostApp.callAppMethod("selectMdiItem", 1, isSave);
                }
                
            } else {
                
                // 저장시 재조회를 위한 게시글 시퀀스값 저장
                var vnBbsENo = app.lookup("subDtlSave");
                if (vnBbsENo.getMetadata("RESRCE_NO")) {
                    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_NO", vnBbsENo.getMetadata("RESRCE_NO"));
                    util.DataMap.setValue(app, "dmDtlParam", "RPT_SE_CD", vnBbsENo.getMetadata("RPT_SE_CD"));
                    util.DataMap.setValue(app, "dmDtlParam", "TASKWK_RPT_SN", vnBbsENo.getMetadata("TASKWK_RPT_SN"));
                    modifyAuth = true;
                }
                doDtlList("save");
            }
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsDtlList = app.lookup("dsList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    /** @type cpr.data.DataMap */
    var voUserInfoMap = util.Auth.getUserInfo(app);
    var voUserInfo = voUserInfoMap.getDatas();
    
    if (!poData) return;
    isSave = false;
    modifyAuth = false;
    
    voDsDtlList.clear();
    // 전달받은 데이터맵 빌드
    voDmDtlParma.build(poData);
    // 수정권한 설정
    if (voDmDtlParma.getValue("APLY_PIC_NO") == voUserInfo["ENFSN_NO"])
        modifyAuth = true;
    
    // 콤보조회 서브미션 호출
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        
        if (psType == "CREATE") {
            modifyAuth = true;
            voDsDtlList.insertRowData(0, false, poData);
            initSelect();
            app.lookup("cmnMultifileupload").getFiles();
            setDtlCrud(psType);
            app.lookup("cmb1").focus();
            
        } else if (psType == "READ") {
            doDtlList();
        }
    });
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    
    var voHostApp = app.getHostAppInstance();
    var voDsList = app.lookup("dsList");
    var grpBoardDtl = app.lookup("grpBoardDtl");
    var cmb4 = app.lookup("cmb4");
    
    app.lookup("ipb3").readOnly = true;
    if (psType == "READ") {
        
        util.Control.setVisible(app, true, ["opt10", "opt11", "ipb4", "dti1"]);
        util.Control.setReadOnly(app, true, ["cmb1", "cmb2", "cmb3", "cmnDaterangePicker1", "ipb1", "txa1", "cmnMultifileupload"]);
        
        util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnRevise", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnList"]);
        
        if (modifyAuth) {
            if (cmb4.value == '0')
                util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
            if (cmb4.value == '5') {
                util.Control.setVisible(app, true, ["btnRevise"]);
            }
        }
        
        setAprvSttsCmb(psType);
        
        app.lookup("comFormTitle").title = "운영보고 조회";
        
        if (typeof app.lookup("grpBoardDtl").getChild("newGroup") != "undefined") {
            app.lookup("grpBoardDtl").getChild("newGroup").dispose();
        }
        
    } else {
        
        util.Control.setReadOnly(app, false, ["ipb1", "txa1", "cmnMultifileupload"]);
        
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btnRestore", "btn1"]);
        util.Control.setVisible(app, true, ["btnList", "btnSave"]);
        
        setAprvSttsCmb(psType);
        
        if (psType == "CREATE") {
            
            util.Control.setReadOnly(app, false, ["cmb1", "cmb2", "cmb3", "cmnDaterangePicker1"]);
            
            app.lookup("comFormTitle").title = "운영보고 등록";
            
            util.Control.setVisible(app, false, ["opt10", "opt11", "dti1", "ipb4"]);
            var newGroup = new cpr.controls.Container("newGroup");
            if (grpBoardDtl.getChild("newGroup") == undefined) {
                grpBoardDtl.addChild(newGroup, {
                    rowIndex: 1,
                    colIndex: 2,
                    colSpan: 4
                });
                app.lookup("cmb1").focus();
            }
            
        } else if (psType == "UPDATE") {
            util.Control.setReadOnly(app, true, ["cmb1", "cmb2", "cmb3", "cmb4"]);
            
            util.Control.setVisible(app, true, ["btnRestore"]);
            
            setAprvSttsCmb(psType);
            
            app.lookup("comFormTitle").title = "운영보고 수정";
        }
    }
    util.Control.redraw(app, "grpData");
}

function initSelect() {
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.isSelected(0) && cmbBizYr.getItemByValue(moment().year())) cmbBizYr.selectItemByValue(moment().year());
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, 'months').format('YYYYMMDD');
    app.lookup("cmnDaterangePicker1").endDate = moment().format('YYYYMMDD');
    if (app.lookup("cmb2").getItemCount() == 2) app.lookup("cmb2").selectItem(1);
    app.lookup("cmb4").clearFilter();
    app.lookup("cmb4").selectItem(0);
}

function setAprvSttsCmb(psType) {
    var cmb4 = app.lookup("cmb4");
    var btn1 = app.lookup("btn1");
    var aprvSttsSeCd = cmb4.value;
    
    cmb4.readOnly = true;
    btn1.visible = false;
    switch (aprvSttsSeCd) {
        case '0':
            if (modifyAuth) {
                cmb4.readOnly = false;
                cmb4.setFilter("value == '0' || value == '1'");
                if (psType == "READ")
                    btn1.visible = true;
            }
            break;
        case '1':
        case '4':
            if (aprvAuth) {
                cmb4.readOnly = false;
                cmb4.setFilter("value != '0' && value != '1'");
                btn1.visible = true;
            }
            break;
        case '5':
            if (modifyAuth) {
                cmb4.readOnly = false;
                cmb4.setFilter("value == '5' || value == '1'");
                if (psType == "READ")
                    btn1.visible = true;
            }
            break;
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    /** @type cpr.data.DataMap */
    var voUserInfoMap = util.Auth.getUserInfo(app)
    var voUserInfo = voUserInfoMap.getDatas();
    
    var vsInstTypeSeCd = voUserInfo["INST_TYPE_SE_CD"];
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);
    if (vsInstTypeSeCd == 6 && (vsGroupAuthrtSeCd == 00 || vsGroupAuthrtSeCd == 10 || vsGroupAuthrtSeCd == 20))
        aprvAuth = true;
    else
        aprvAuth = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb4 = e.control;
    var ipb3 = app.lookup("ipb3");
    
    if (cmb4.value == "3" || cmb4.value == "5") { // 반려 or 수정요청 시
        ipb3.clear();
        ipb3.readOnly = false;
    } else {
        ipb3.clear();
        ipb3.readOnly = true;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    app.lookup("cmb2").selectItem(0);
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick2(e) {
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        util.Control.setVisible(app, false, ["btnSave", "btnRevise", "btnDelete", "btnRestore"]);
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    app.lookup("dsList").revert();
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick2(e) {
    app.lookup("dsList").revert();
    setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    
    if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "삭제 권한이 없습니다.");
        return;
    }
    util.Msg.confirm(app, "CRM-M002", null, function() {
        util.DataSet.deleteRow(app, "dsList", 0);
        doDtlSave("DELETE");
    }, function() {}, "삭제확인");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
    if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        // 파일 및 데이터 저장
        app.lookup("cmnMultifileupload").send(doDtlSave);
    }, function() {}, "저장확인");
}

/*
 * "처리" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var ipt3 = app.lookup("ipb3");
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
    if (!util.FreeForm.isModified(app, "grpBoardDtl2", "MSG")) return false;
    if (!ipt3.readOnly && ipt3.value == '') {
        util.Msg.alert(app, "WRN-M001", "수정 또는 반려사유 내용");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M004", null, function() {
        doDtlSave();
    }, function() {}, "확인");
}