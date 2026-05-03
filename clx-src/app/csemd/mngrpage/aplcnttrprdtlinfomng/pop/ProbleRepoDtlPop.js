/************************************************
 * @파일명 : ProbleRepoDtlPop.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 9. 13. 오후 7:39:29
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var msCrudType = null; // step에 따른 탭상태
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자번호
var userInstNo = util.Auth.getUserInfo(app, "INST_NO"); // 종사자기관번호
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
var groupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD").substr(1,2); // 권한구분코드

var voSrvcExcnBizNo = null;
var voAltmntGroupSeCd = null;
var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

// 리스트상세보기 및 저장시 상세화면 호출
function selectDtlInfo(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    voDsList.clear();
    console.log("voDmParam : ", voDmDtlParam.getDatas());
    var voData = voDmDtlParam.getDatas();
    
    app.lookup("opt11").value = voData.CASE_MNG_NO + '-' + voData.CASE_MNG_ODRNO
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            //util.Control.redraw(app, "grpData");
            util.Control.setReadOnly(app, true, ["cmb5", "cmb2", "cmb1"]);
            var rrno = app.lookup("dsList").getValue(0, "RRNO_ENCPT");
            app.lookup("dsList").setValue(0, "RRNO_ENCPT", rrno.substr(0, 6) + '-' + rrno.substr(6, 7));
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ");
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
        
        var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");
        var dsAltmntGroup = app.lookup("dsAltmntGroupSclasSeCd");
        var dsSrvcExcn = app.lookup("dsSrvcExcnBizCmb");
        
        if (untTaskwkSeCd == "U07" || untTaskwkSeCd == "U08")
            dsAltmntGroup.setFilter("UP_CMMNS_CD_VALUE == '" + dsSrvcExcn.getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD") + "'");
        
        if (pbSuccess) {
            if (psType == "CREATE") {
                util.Control.setFocus(app, "cmb5");
                app.lookup("opt11").value = ''
                voDsList.clear();
                voDsList.insertRowData(0, false, poData);
                
                setDtlCrud(psType);
            } else if (psType == "READ") {
                
                selectDtlInfo();
                
                util.Control.setVisible(app, false, ["btn3", "btn6"]); // 저장, 취소
                // util.Control.setVisible(app, true, ["btn1", "cmnScreenPrintBtn", "btn4", "btn7", "btn8"]); // 관리자확인, 보고서출력, 수정, 목록, 닫기
                util.Control.setVisible(app, true, ["btn4", "btn7", "btnPrint"]); //보고서출력, 수정, 목록
                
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
    var voConfirm = app.lookup("dsList").getValue(0, "MNGR_IDNTY_YN");
    var cmbBizYr = app.lookup("cmb5");
    var voProbleRepoList = app.lookup("dsList");
    
    util.Control.setVisible(app, false, ["btn3", "btn6", "btnPrint", "btn1", "btn4"]); // 저장, 취소, 보고서 출력, 관리자확인
    util.Control.setReadOnly(app, true, ["cmb5", "cmb2", "cmb1", "dti1", "cmb3"]); // "cmb4"
    
    msCrudType = psType;
    if (psType == "READ") {
        util.Control.setVisible(app, true, ["btn4", "btn7", "btnPrint"]); // 수정, 목록, 출력
        
        util.Control.setReadOnly(app, true, ["grpData"]);
                
        // 본인이 작성한 보고서만 수정가능
        if(userNo != voProbleRepoList.getValue(0, "PIC_NO"))
            util.Control.setVisible(app, false, "btn4");
            
        // 관리자확인
        if (groupAuthrt == '00' || groupAuthrt == '10') {
            if (voConfirm == 'N')
                util.Control.setVisible(app, true, "btn1");
            else
                util.Control.setVisible(app, false, ["btn1", "btn4"]);
        } else
            util.Control.setVisible(app, false, "btn1");
        
    } else {
        
        util.Control.setVisible(app, true, ["btn3", "btn6"]); // 저장, 취소
        util.Control.setReadOnly(app, false, ["grpData"]);
        
        if (psType == "CREATE") {
            util.Control.setReadOnly(app, false, ["cmb5", "cmb2", "cmb1", "cmb4", "dti1", "cmb3"]);
            util.Control.setVisible(app, false, "btn6");
            //            app.lookup("cmb5").selectItem(0);
            if (ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
                cmbBizYr.selectItem(0);
            else
                cmbBizYr.selectItemByValue(moment().year());
            
            app.lookup("dti1").value = moment().format("YYYYMMDD");
            app.lookup("dti2").value = '0000';
            app.lookup("opt16").putValue(userNm);
            
            app.lookup("cmb5").focus();
            
        }
    }
    
    util.Control.redraw(app, "grpData");
}
/*
 * 텍스트 에리어에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onTxa3Keydown(e) {
    if (e.keyCode == 9)
        app.lookup("cmb3").focus();
    e.preventDefault();
}
/*
 * 관리자확인버튼 사용유
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click( /* cpr.events.CEvent */ e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click( /* cpr.events.CEvent */ e) {
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click( /* cpr.events.CEvent */ e) {
    var btn3 = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    // 저장시 필수값 check
    if (!util.validate(app, "grpData")) return false;
    
    //저장서브미션
    util.Msg.confirm(app, "CRM-M001", "", function() {
        
        doSave();
        util.Msg.notify(app, "INF-M000", "저장되었습니다.");
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사업연도
 */
function onCmb5SelectionChange2(e) {
    var voSrvcExcnBizNo = app.lookup("cmb2");
    
    if (voSrvcExcnBizNo.getItemCount() == 2)
        voSrvcExcnBizNo.selectItem(1);
    else if (!voSrvcExcnBizNo.getItemByValue(voSrvcExcnBizNo.value))
        voSrvcExcnBizNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 서비스실행사업명
 */
function onCmb2SelectionChange( /* cpr.events.CEvent */ e) {
    var cmbAltmntGroup = app.lookup("cmb1");
    
    if (cmbAltmntGroup.getItemCount() == 2)
        cmbAltmntGroup.selectItem(1);
    else if (!cmbAltmntGroup.getItemByValue(cmbAltmntGroup.value))
        cmbAltmntGroup.selectItem(0);
    
    var cmb2 = e.control;
    var cmbBizYr = app.lookup("cmb5");
    
    cmbBizYr.selectItemByValue(cmb2.getSelectionFirst().row.getValue("BIZ_YR"), false);
    
    var cmbTrpr = app.lookup("cmb4");
    
    if (cmbTrpr.getItemCount() == 2)
        cmbTrpr.selectItem(1);
    else if (!cmbTrpr.getItemByValue(cmbTrpr.value))
        cmbTrpr.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 생활동
 */
function onCmb1SelectionChange( /* cpr.events.CEvent */ e) {
    var cmbTrpr = app.lookup("cmb4");
    
    if (cmbTrpr.getItemCount() == 2)
        cmbTrpr.selectItem(1);
    else if (!cmbTrpr.getItemByValue(cmbTrpr.value))
        cmbTrpr.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 대상자명콤보
 */
function onCmb4SelectionChange( /* cpr.events.CEvent */ e) {
    var cmb4 = e.control;
    var sItem = cmb4.getSelectionFirst();
    
    var optCaseMngView = app.lookup("opt11"); // 사례관리번호
    var cmnBirthYmd = app.lookup("cmnbirthday1");
    
    var cmbSxdxSeCd = app.lookup("cmb6"); // 대상자성별
    var optAbcgGrade = app.lookup("opt23"); // 대상자학력
    var optIndividLeader = app.lookup("opt26"); // 개별화지도자
    var optWeeklyLeader = app.lookup("opt20"); // 주간지도자
    var optAnightLeader = app.lookup("opt15"); // 야간지도자(A)
    var optBnightLeader = app.lookup("opt28"); // 야간지도자(B)
    var dsList = app.lookup("dsList");
    
    if (ValueUtil.isNull(sItem.value)) {
        optCaseMngView.putValue('');
        cmnBirthYmd.birthDate = '';
        cmnBirthYmd.age = '';
        cmbSxdxSeCd.clearSelection();
        optAbcgGrade.putValue('');
        optIndividLeader.putValue('');
        optWeeklyLeader.putValue('');
        optAnightLeader.putValue('');
        optBnightLeader.putValue('');
        
    } else {
        optCaseMngView.putValue(sItem.row.getValue("CASE_MNG_VIEW"));
        
        cmnBirthYmd.birthDate = sItem.row.getValue("BRDT");
        cmnBirthYmd.age = sItem.row.getValue("AGEA");
        
        cmbSxdxSeCd.putValue(sItem.row.getValue("SXDC_SE_CD"));
        optAbcgGrade.putValue(sItem.row.getValue("ACBG_GRADE"));
        optIndividLeader.putValue(sItem.row.getValue("INDIVID_NM"));
        optWeeklyLeader.putValue(sItem.row.getValue("WEEKLY_NM"));
        optAnightLeader.putValue(sItem.row.getValue("ANIGHT_NM"));
        optBnightLeader.putValue(sItem.row.getValue("BNIGHT_NM"));
        dsList.setValue(0, "CASE_MNG_NO", sItem.row.getValue("CASE_MNG_NO"));
        dsList.setValue(0, "CASE_MNG_ODRNO", sItem.row.getValue("CASE_MNG_ODRNO"));
        dsList.setValue(0, "TKCG_INST_NO", userInstNo); // 종사자기관번호
        dsList.setValue(0, "PIC_NO", userNo); // 종사자번호        
        
    }
    
    app.lookup("grp1").redraw();
    
    var cmbBizYr = app.lookup("cmb5");
    var cmbSrvcExcn = app.lookup("cmb2");
    var cmbAltmntGroup = app.lookup("cmb1");
    
    cmbAltmntGroup.selectItemByValue(cmb4.getSelectionFirst().row.getValue("ALTMNT_GROUP_SCLAS_SE_CD"), false);
    cmbSrvcExcn.selectItemByValue(cmb4.getSelectionFirst().row.getValue("SRVC_EXCN_BIZ_NO"), false);
    cmbBizYr.selectItemByValue(cmbSrvcExcn.getSelectionFirst().row.getValue("BIZ_YR"), false);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사건사고분류콤보 → 기타 선택시 인풋박스 활성화
 */
function onCmb3SelectionChange( /* cpr.events.CEvent */ e) {
    var cmb3 = e.control;
    
    var voIacList = app.lookup("cmb3");
    var voIacText = app.lookup("ipb2");
    
    // 기타선택시
    if (voIacList.value == '99') {
        // 기타명 입력창 활성화
        util.Control.setVisible(app, true, "ipb2");
        voIacText.focus();
        
    } else
        // 비활성화
        util.Control.setVisible(app, false, "ipb2");
}

/*
 * "관리자확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CEvent */ e) {
    var voDsList = app.lookup("dsList");
    
    //저장서브미션
    util.Msg.confirm(app, "처리하시겠습니까?", null, function() {
        app.lookup("dsList").setValue(0, "MNGR_IDNTY_YN", 'Y');
        // 저장 서브미션 호출
        util.Submit.send(app, "subConfirm", function(pbSuccess) {
            if (pbSuccess) {
                
                isSave = true;
                
                selectDtlInfo("save");
            }
        });
        util.Msg.notify(app, "처리되었습니다.");
    });
    
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(e) {
    var voDsList = app.lookup("dsList");
    
    voDsList.revert();
    
    util.Control.redraw(app, "grpData");
    setDtlCrud("READ");
}

/*
 * "목록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
    
}

/*
 * "출력" 버튼(btnPrint)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnPrintClick(e) {
    var btnPrint = e.control;
    var voDmRenu = app.lookup("dmRenu");
    util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess) {
        voDmRenu.setValue('NM_DECPT', app.lookup('dsList').getValue(0, "TRPR_NM_ENCPT"));
        voDmRenu.setValue('TRPR_INFO_NO', app.lookup('dsList').getValue(0, "TRPR_INFO_NO"));
        voDmRenu.setValue('CASE_MNG_NO', app.lookup('dmDtlParam').getValue("CASE_MNG_NO"));
        voDmRenu.setValue('CASE_MNG_ODRNO', app.lookup('dmDtlParam').getValue("CASE_MNG_ODRNO"));
        voDmRenu.setValue('WRT_YMD', app.lookup('dmDtlParam').getValue("WRT_YMD"));
        voDmRenu.setValue('INCDNT_ACDNT_CL_SE_CD', app.lookup('dmDtlParam').getValue("INCDNT_ACDNT_CL_SE_CD"));
        voDmRenu.setValue('MNG_SN', app.lookup('dmDtlParam').getValue("MNG_SN"));
        voDmRenu.setValue('RRNO_ENCPT', app.lookup('dsList').getValue(0, "RRNO_ENCPT")); //주민번호복호화
        voDmRenu.setValue('INDIVID_NM', app.lookup('dsList').getValue(0, "INDIVID_NM")); //개별화담당자명
        voDmRenu.setValue('WEEKLY_NM', app.lookup('dsList').getValue(0, "WEEKLY_NM")); //주간담당자명
        voDmRenu.setValue('ANIGHT_NM', app.lookup('dsList').getValue(0, "ANIGHT_NM")); //야간A담당자명
        voDmRenu.setValue('BNIGHT_NM', app.lookup('dsList').getValue(0, "BNIGHT_NM")); //야간B담당자명
        voDmRenu.setValue("CRTF_SE_CD", "21"); // 21 : 문제행동발생 보고서
        
        voDmRenu.setValue("OFFCS_PIC_NO", app.lookup("dsList").getValue(0, "PIC_NO"));
        
        var initValue = voDmRenu.getDatas();
        
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function() {
            
        }, initValue);
    });
}