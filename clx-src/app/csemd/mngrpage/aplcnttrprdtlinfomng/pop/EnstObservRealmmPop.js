/************************************************
 * @파일명 : EnstObservRealMmPop.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 9. 13. 오후 6:22:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = null; // step에 따른 탭상태
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자번호
var userInstNo = util.Auth.getUserInfo(app, "INST_NO"); // 종사자기관번호

var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

// 리스트목록 및 저장시 상세화면 호출
function selectDtlInfo(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    var voDsList = app.lookup("dsList");
    var voDsEmotion = app.lookup("dsEmotion");
    
    var voData = voDmDtlParam.getDatas();
    
    app.lookup("opt11").value = voData.CASE_MNG_NO + '-' + voData.CASE_MNG_ODRNO;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            for (var idx = 0; idx < voDsEmotion.getRowCount(); idx++) {
                var value = voDsList.getValue(0, "DEOFST_LEVEL_DGREE_CNT" + (idx + 1));
                
                voDsEmotion.setValue(idx, "DEOFST_LEVEL", value);
            }
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ")
        }
        
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    var voDsList = app.lookup("dsList");
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var msg = app.lookup("subSave").getMetadata("errorMsg");
            
            if (ValueUtil.isNull(msg)) {
                isSave = true;
                util.Msg.notify(app, "INF-M000", "저장되었습니다.");
            } else
                util.Msg.alert(app, msg);
        }
        setDtlCrud("READ");
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    isSave = false;
    
    voDsList.clear();
    voDmDtlParam.clear();
    voDmDtlParam.build(poData);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");
            var dsAltmntGroup = app.lookup("dsAltmntGroupSclasSeCd");
            var dsSrvcExcn = app.lookup("dsSrvcExcnBizCmb");
            
            if (untTaskwkSeCd == "U07" || untTaskwkSeCd == "U08")
                dsAltmntGroup.setFilter("UP_CMMNS_CD_VALUE == '" + dsSrvcExcn.getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD") + "'");
            
            if (psType == "CREATE") {
                app.lookup("dsEmotion").revert();
                voDsList.insertRowData(0, false, poData);
                
                setDtlCrud(psType);
            } else if (psType == "READ") {
                selectDtlInfo();
            }
        }
    });
    
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var voDsList = app.lookup("dsList");
    
    msCrudType = psType;
    
    // 버튼 visible 초기화 (모두 false)
    util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlUpdate", "btnDtlCancel"]);
    util.Control.setReadOnly(app, true, ["cmb1", "cmb2", "cmb4", "cmb3", "dti1", "rdb1", "grd1"]);
    
    if (psType == "READ") {
        util.Control.setVisible(app, true, ["btnDtlUpdate"]); // 수정
        
    } else {
        util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel"]); // 저장, 취소
        util.Control.setReadOnly(app, false, "grd1");
        
        if (psType == "CREATE") {
            
            util.Control.setReadOnly(app, false, ["cmb1", "cmb2", "cmb4", "cmb3", "dti1", "rdb1"]);
            util.Control.setVisible(app, false, "btnDtlCancel");
            
            var cmbBizYr = app.lookup("cmb1");
            var cmbSrvcExcn = app.lookup("cmb2");
            var cmbAltmntGroup = app.lookup("cmb4");
            var cmbTrpr = app.lookup("cmb3");
            
            if (cmbBizYr.getItemByValue(moment().year()))
                cmbBizYr.selectItemByValue(moment().year());
            if (cmbSrvcExcn.getItemCount() == 2)
                cmbSrvcExcn.selectItem(1);
            if (cmbAltmntGroup.getItemCount() == 2)
                cmbAltmntGroup.selectItem(1);
            if (cmbTrpr.getItemCount() == 2)
                cmbTrpr.selectItem(1);
            app.lookup("dti1").value = moment().format("YYYYMMDD");
            app.lookup("opt20").putValue(userNm);
            voDsList.setValue(0, "PIC_NO", userNo);
            
            app.lookup("cmb1").focus();
        }
    }
    util.Control.redraw(app, "grpData");
}

// 행동현황 점수 저장
function setDeofstLevelDgreeCnt() {
    var voDsList = app.lookup("dsList");
    var voDsEmotion = app.lookup("dsEmotion");
    
    for (var idx = 0; idx < voDsEmotion.getRowCount(); idx++) {
        var value = voDsEmotion.getValue(idx, "DEOFST_LEVEL");
        
        voDsList.setValue(0, "DEOFST_LEVEL_DGREE_CNT" + (idx + 1), value);
        
    }
    
    //저장서브미션
    doSave();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick( /* cpr.events.CEvent */ e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick2( /* cpr.events.CEvent */ e) {
    var btnDtlSave = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    // 저장시 필수값 check
    if (ValueUtil.isNull(app.lookup("cmb1").value)) {
        util.Msg.alert(app, "WRN-M001", "사업연도 선택", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("cmb2").value)) {
        util.Msg.alert(app, "WRN-M001", "과정선택", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("cmb4").value)) {
        util.Msg.alert(app, "WRN-M001", "생활동 선택", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("cmb3").value)) {
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("dti1").value)) {
        util.Msg.alert(app, "WRN-M001", "작성일 확인", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("rdb1").value)) {
        util.Msg.alert(app, "WRN-M001", "영역 선택", function() {}, "경고");
        return false;
    }
    
    var flag = false;
    app.lookup("dsEmotion").findAllRow("1==1").forEach(function(each) {
        if (ValueUtil.isNull(each.getValue("DEOFST_LEVEL"))) {
            flag = true;
            
        }
    });
    
    if (flag) {
        util.Msg.alert(app, "WRN-M001", "행동현황 확인", function() {}, "경고");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        setDeofstLevelDgreeCnt();
    }, function() {});
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * (사업연도 콤보)
 */

function onCmb1SelectionChange( /* cpr.events.CEvent */ e) {
    
    var voSrvcExcnBizNo = app.lookup("cmb2");
    
    if (voSrvcExcnBizNo.getItemCount() == 2)
        voSrvcExcnBizNo.selectItem(1);
    else if (!voSrvcExcnBizNo.getItemByValue(voSrvcExcnBizNo.value))
        voSrvcExcnBizNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * (과정콤보)
 */
function onCmb2SelectionChange( /* cpr.events.CEvent */ e) {
    var cmbAltmntGroup = app.lookup("cmb4");
    
    if (cmbAltmntGroup.getItemCount() == 2)
        cmbAltmntGroup.selectItem(1);
    else if (!cmbAltmntGroup.getItemByValue(cmbAltmntGroup.value))
        cmbAltmntGroup.selectItem(0);
    
    var cmb2 = e.control;
    var cmbBizYr = app.lookup("cmb1");
    
    cmbBizYr.selectItemByValue(cmb2.getSelectionFirst().row.getValue("BIZ_YR"), false);
    
    var cmbTrpr = app.lookup("cmb3");
    
    if (cmbTrpr.getItemCount() == 2)
        cmbTrpr.selectItem(1);
    else if (!cmbTrpr.getItemByValue(cmbTrpr.value))
        cmbTrpr.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * (생활동콤보)
 */
function onCmb4SelectionChange( /* cpr.events.CEvent */ e) {
    var cmbTrpr = app.lookup("cmb3");
    
    if (cmbTrpr.getItemCount() == 2)
        cmbTrpr.selectItem(1);
    else if (!cmbTrpr.getItemByValue(cmbTrpr.value))
        cmbTrpr.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 대상자콤보 선택
 */
function onCmb3SelectionChange( /* cpr.events.CEvent */ e) {
    var cmb3 = e.control;
    var sItem = cmb3.getSelectionFirst();
    
    var optCaseTrpr = app.lookup("opt11");
    var cmbSxdcSeCd = app.lookup("cmb5");
    var optAcbgGrade = app.lookup("opt19");
    var dsDsList = app.lookup("dsList");
    var cmnBirthYmd = app.lookup("cmnbirthday1");
    
    if (ValueUtil.isNull(sItem.value)) {
        optCaseTrpr.putValue('');
        cmnBirthYmd.birthDate = '';
        cmnBirthYmd.age = '';
        cmbSxdcSeCd.clearSelection();
        optAcbgGrade.putValue('');
    } else {
        optCaseTrpr.putValue(sItem.row.getValue("CASE_MNG_VIEW"));
        cmnBirthYmd.birthDate = sItem.row.getValue("BRDT");
        cmnBirthYmd.age = sItem.row.getValue("AGEA");
        
        cmbSxdcSeCd.selectItemByValue(sItem.row.getValue("SXDC_SE_CD"));
        optAcbgGrade.putValue(sItem.row.getValue("ACBG_GRADE"));
        dsDsList.setValue(0, "CASE_MNG_NO", sItem.row.getValue("CASE_MNG_NO"));
        dsDsList.setValue(0, "CASE_MNG_ODRNO", sItem.row.getValue("CASE_MNG_ODRNO"));
        dsDsList.setValue(0, "CASE_MNG_VIEW", sItem.row.getValue("CASE_MNG_VIEW"));
        dsDsList.setValue(0, "TKCG_INST_NO", userInstNo); // 종사자 기관번호
        dsDsList.setValue(0, "PIC_NO", userNo); // 종사자번호
    }
    
    app.lookup("grp1").redraw();
    
    var cmbBizYr = app.lookup("cmb1");
    var cmbSrvcExcn = app.lookup("cmb2");
    var cmbAltmntGroup = app.lookup("cmb4");
    
    cmbAltmntGroup.selectItemByValue(cmb3.getSelectionFirst().row.getValue("ALTMNT_GROUP_SCLAS_SE_CD"), false);
    cmbSrvcExcn.selectItemByValue(cmb3.getSelectionFirst().row.getValue("SRVC_EXCN_BIZ_NO"), false);
    cmbBizYr.selectItemByValue(cmbSrvcExcn.getSelectionFirst().row.getValue("BIZ_YR"), false);
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick2(e) {
    var voDsList = app.lookup("dsList");
    
    voDsList.revert();
    
    util.Control.redraw(app, "grpData");
    
    setDtlCrud("READ");
}

/*
 * "목록" 버튼(btnDtlList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlListClick3(e) {
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}