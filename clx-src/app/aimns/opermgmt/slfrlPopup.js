/************************************************
 * @파일명 : slfrlPopup.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 19. 오후 4:02:37
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

var isSave = false;

var modifyAuth = false;
var aprvAuth = false;

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList() {
    var dsList = app.lookup("dsList");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            app.lookup("cmnMultifileUpload1").getFiles();
            app.lookup("cmnMultifileUpload2").getFiles();
            
            setDtlCrud("READ");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(psStatus) {
    var dsList = app.lookup("dsList");
    
    if (!dsList.getValue(0, "ATFINO")) {
        util.Msg.alert(app, "WRN-M001", "첨부파일");
        return;
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            if (psStatus == "DELETE") {
                app.close(isSave);
            } else {
                
                // 저장시 재조회를 위한 게시글 시퀀스값 저장
                var vnBbsENo = app.lookup("subSave");
                if (!ValueUtil.isNull(vnBbsENo.getMetadata("SLFRL_SUBSID_NO"))) {
                    util.DataMap.setValue(app, "dmDtlParam", "SLFRL_SUBSID_NO", vnBbsENo.getMetadata("SLFRL_SUBSID_NO"));
                }
                doList();
            }
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "0" | "1" | else} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    modifyAuth = false;
    isSave = false;
    
    voDmDtlParam.build(poData);
    
    if (psType == "CREATE") {
        
        voDsList.clear();
        voDsList.insertRowData(0, true, poData);
        
        setDtlCrud(psType);
        
    } else if (psType == "READ") {
        
        doList();
    }
}

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var cmb1 = app.lookup("cmb1");
    var voDsList = app.lookup("dsList").getRow(0);
    var enfsnNo = userInfo["ENFSN_NO"];
    var intNm = userInfo["INST_NM"];
    var aplyPicNo = voDsList.getValue("APLY_PIC_NO");
    var aprvStts = voDsList.getValue("APRV_STTS_SE_CD");
    
    // 수정권한 부여
    if (enfsnNo == aplyPicNo || psType == "CREATE")
        modifyAuth = true;
    
    // 승인상태에 따른 콤보 필터
    switch (aprvStts) {
        case "0":
        case "5":
            cmb1.setFilter("value == '0' || value == '1'");
            break;
        case "1":
        case "4":
            cmb1.setFilter("value != '0' && value != '1'");
            break;
        case "2":
            cmb1.setFilter("value == '2' || value == '5'");
            break;
    }
    
    // 컨트롤 상태 초기화
    util.Control.setVisible(app, false, ["btnSave", "btnRevise", "btnDelete", "btnRestore"]);
    util.Control.setReadOnly(app, true, ["cmb1", "txaPrgrsResultCn", "cmnMultifileUpload1", "cmnMultifileUpload2"]);
    
    switch (psType) {
        case "READ":
            switch (aprvStts) {
                case "0":
                    if (modifyAuth)
                        util.Control.setVisible(app, true, "btnDelete");
                case "5":
                    if (modifyAuth)
                        util.Control.setVisible(app, true, "btnRevise");
                    break;
                case "1":
                case "4":
                    if (aprvAuth)
                        util.Control.setVisible(app, true, "btnRevise");
                    break;
                case "2":
                    if (modifyAuth || aprvAuth)
                        util.Control.setVisible(app, true, "btnRevise");
                    break;
            }
            break;
        case "UPDATE":
            util.Control.setVisible(app, true, "btnRestore");
            switch (aprvStts) {
                case "2":
                    if (modifyAuth)
                        util.Control.setReadOnly(app, false, "cmnMultifileUpload2");
                    break;
                case "4":
                    if (aprvAuth)
                        util.Control.setReadOnly(app, false, "txaPrgrsResultCn");
                    break;
            }
            if (aprvStts == "2" && modifyAuth) {
                util.Control.setVisible(app, true, "btnSave");
                break;
            }
        case "CREATE":
            util.Control.setVisible(app, true, "btnSave");
            util.Control.setReadOnly(app, false, "cmb1");
            if (modifyAuth)
                util.Control.setReadOnly(app, false, "cmnMultifileUpload1");
            break;
    }
    app.lookup("grpData").redraw();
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
    var voUserInfoMap = util.Auth.getUserInfo(app);
    var voUserInfo = voUserInfoMap.getDatas();
    
    var vsInstTypeSeCd = voUserInfo["INST_TYPE_SE_CD"];
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);
    if (vsInstTypeSeCd == 6 && (vsGroupAuthrtSeCd == 00 || vsGroupAuthrtSeCd == 10 || vsGroupAuthrtSeCd == 20))
        aprvAuth = true;
    else
        aprvAuth = false;
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            setDtlData(voInitValue.type, voInitValue.param);
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var cmb1 = app.lookup("cmb1");
    var txaPrgrsResultCn = app.lookup("txaPrgrsResultCn");
    var dsList = app.lookup("dsList");
    
    if (!dsList.getValue(0, "APRV_STTS_SE_CD")) {
        util.Msg.alert(app, "WRN-M001", "승인상태");
        return;
    }
    
    if (!txaPrgrsResultCn.readOnly && ValueUtil.isNull(txaPrgrsResultCn.value)) {
        util.Msg.alert(app, "WRN-M013", "승인/반려 사유내용");
        return;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        if (!app.lookup("cmnMultifileUpload2").readOnly)
            app.lookup("cmnMultifileUpload2").send(doSave);
        else
            app.lookup("cmnMultifileUpload1").send(doSave);
    }, function() {}, "저장확인");
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    setDtlCrud("UPDATE");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    app.close(isSave);
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    app.lookup("dsList").revert();
    app.lookup("cmnMultifileUpload1").getFiles();
    app.lookup("cmnMultifileUpload2").getFiles();
    setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        util.DataSet.deleteRow(app, "dsList", 0);
        doSave("DELETE");
        
    }, function() {}, "삭제확인");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    var txaPrgrsResultCn = app.lookup("txaPrgrsResultCn");
    if (aprvAuth)
        switch (cmb1.value) {
            case "2":
            case "3":
            case "4":
            case "5":
                txaPrgrsResultCn.readOnly = false;
                break;
            default:
                txaPrgrsResultCn.value = null;
                txaPrgrsResultCn.readOnly = true;
                break;
        }
}