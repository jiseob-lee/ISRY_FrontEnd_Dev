/************************************************
 * @파일명 : goalHrCntMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 6. 28. 오전 9:35:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var voUserInfoMap = util.Auth.getUserInfo(app);
var voUserInfo = voUserInfoMap.getDatas();

var isSave = false;

var goalOperSe = "0";

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            // CRUD 설정
            setDtlCRUD();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            doList("save");
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 * @param {any} poData 데이터
 */
function setDtlData(poData) {
    var voDsDtlList = app.lookup("dsList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    isSave = false;
    
    voDsDtlList.clear();
    
    // 전달받은 데이터맵 빌드
    voDmDtlParma.build(poData);
    
    voDmDtlParma.setValue("GOAL_OPER_SE", goalOperSe);
    if (voUserInfo["INST_TYPE_SE_CD"] == '8') {
        voDmDtlParma.setValue("PIC_FLNM", voUserInfo["USER_NM"]);
        var telNo = voUserInfo["WRD_TELNO"];
        if (ValueUtil.isNull(telNo)) {
            telNo = voUserInfo["MOBILE"];
        }
        telNo = formatingPhoneNo(telNo);
        voDmDtlParma.setValue("PIC_TELNO", telNo);
    }
    
    doList();
}
exports.setDtlData = setDtlData;

function setDtlCRUD(state) {
    
    // CRUD visible 및 readOnly 상태 초기화
    util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore"]);
    util.Control.setReadOnly(app, true, "grpData");
    
    if (state == "UPDATE") {
        // 수정상태 CRUD [저장,취소,목록]
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        // 내용 수정가능
        util.Control.setReadOnly(app, false, "grpData");
    } else if (voUserInfo["MDFCN_BUTTON_USE_YN"] == "Y") {
        // 읽기상태 CRUD [수정(권한에 따라),목록]
        // 수정권한 설정
        util.Control.setVisible(app, true, "btnUpdate");
    }
}

function formatingPhoneNo(phoneNo) {
    var result;
    if (phoneNo.length == 11) {
        result = phoneNo.substr(0, 3) + "-" + phoneNo.substr(3, 4) + "-" + phoneNo.substr(7, 4);
    } else if (phoneNo.length == 10) {
        if (phoneNo.substr(0, 2) == "02") {
            result = phoneNo.substr(0, 2) + "-" + phoneNo.substr(2, 4) + "-" + phoneNo.substr(6, 4);
        } else {
            result = phoneNo.substr(0, 3) + "-" + phoneNo.substr(3, 3) + "-" + phoneNo.substr(6, 4);
        }
    } else if (phoneNo.length == 9) {
        result = phoneNo.substr(0, 2) + "-" + phoneNo.substr(2, 3) + "-" + phoneNo.substr(5, 4);
    } else if (phoneNo.length == 8) {
        result = phoneNo.substr(0, 4) + "-" + phoneNo.substr(4, 4);
    } else {
        result = phoneNo;
    }
    return result;
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    // 콤보조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess) {});
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    // 입력 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    // 입력 그리드 변경사항 체크
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    // 저장 하시겠습니까?    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e) {
    // CRUD 설정
    setDtlCRUD("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", function() {
            // 데이터 초기화   
            util.Grid.revertAllData(app, "grdList");
            
            // CRUD 설정
            setDtlCRUD();
        })) {
        return false;
    }
    
    // 데이터 초기화   
    util.Grid.revertAllData(app, "grdList");
    
    // CRUD 설정
    setDtlCRUD();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var voHostApp = app.getHostAppInstance();
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", function() {
            if (voHostApp.hasAppMethod("selectMdiItem")) {
                voHostApp.callAppMethod("selectMdiItem", 1, isSave);
            }
        })) {
        return false;
    }
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 새로운 행에 자원번호, 학기구분코드(00), 보고월(00) 입력
    e.row.setValue("RESRCE_NO", voDmDtlParam.getValue("RESRCE_NO"));
    e.row.setValue("SEMSTR_SE_CD", "00");
    e.row.setValue("RPT_MM", "00");
}