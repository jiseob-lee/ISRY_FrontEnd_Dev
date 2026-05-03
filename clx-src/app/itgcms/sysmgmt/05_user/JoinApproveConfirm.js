/************************************************
 * @파일명 : JoinApproveConfirm.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 1. 25. 오후 3:09:50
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
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
}

/**
 * 콤보박스 선택 (그룹권한)
 * 
 * @param {String} psCmbCtrlId      콤보박스 컨트롤 ID
 * @param {String} psCodeVal        그룹권한구분코드 값
 */
function selectItemByGroupAuthrt(psCmbCtrlId, psCodeVal) {
    
    /** @type cpr.controls.ComboBox */
    var vcComboBox = app.lookup(psCmbCtrlId);
    
    // 그룹권한유형 검색 조건
    var condition = "";
    var srchVal = "";
    
    /** @type cpr.data.IDataRow */
    var findRow = null;
    
    // 선택할 Item Index 초기화
    var vnIndex = -1;
    
    // 그룹권한 검색 조건
    var condition = "CMMNS_CD_VALUE == '" + psCodeVal + "'";
    
    console.log("### condition: " + condition);
    findRow = util.DataSet.findRow(app, "dsGroupAuthrtSeCd", condition, false);
    if (findRow) {
        console.log("### 그룹권한명: " + findRow.getValue("CMMNS_CD_VALUE_NM"));
        vnIndex = findRow.getIndex();
    }
    
    // 그룹권한 콤보박스 선택
    vcComboBox.selectItem(vnIndex);
    
    console.log("selectItemByGroupAuthrt value: ", vcComboBox.value);
}

/**
 * 콤보박스 선택 (권한유형)
 * 
 * @param {String} psCmbCtrlId  콤보박스 컨트롤 ID
 * @param {String} psCodeVal    권한구분코드 값
 */
function selectItemByDtlAuthrt(psCmbCtrlId, psCodeVal) {
    
    /** @type cpr.controls.ComboBox */
    var vcComboBox = app.lookup(psCmbCtrlId);
    
    console.log("### authrtSeCd: ", psCodeVal);
    if (ValueUtil.isNull(psCodeVal)) {
        util.Control.reset(app, vcComboBox.id);
        return;
    }
    
    /** @type cpr.data.IDataRow */
    var findRow = null;
    
    // 선택할 Item Index 초기화
    var vnIndex = -1;
    
    // 권한유형 검색 조건
    var condition = "CMMNS_CD_VALUE == '" + psCodeVal + "'";
    
    console.log("### condition: " + condition);
    findRow = util.DataSet.findRow(app, "dsAuthrtSeCd", condition);
    if (findRow) {
        console.log("### 권한유형명: " + findRow.getValue("CMMNS_CD_VALUE_NM"));
        vnIndex = findRow.getIndex();
    }
    
    // 권한유형 콤보박스 선택
    vcComboBox.selectItem(vnIndex);
    
    console.log("selectItemByDtlAuthrt value: ", vcComboBox.value);
}

/**
 * 권한유형 필터링
 * 
 * @param {String} psCmbCtrlId  콤보박스 컨트롤 ID
 * @param {String} psCodeVal    단위업무구분코드 값
 */
function setFilterByDtlAuthrt(psCmbCtrlId, psCodeVal) {
    
    /** @type cpr.controls.ComboBox */
    var vcComboBox = app.lookup(psCmbCtrlId);
    
    /** @type cpr.data.IDataRow */
    var findRow = null;
    
    // 선택할 Item Index 초기화
    var vnIndex = -1;
    
    /* 
     * AUTHRT_SE_CD (권한구분코드) : 추가관리값 정의
     * 
     * ADDTNG_MNG_VALUE1 (단위업무구분코드)
     */
    
    // 권한유형 필터링 조건
    var vsGroupAuthrtSeCd = util.Control.getValue(app, "cmbGroupAuthrt");
    
    // 그룹권한이 일반인 경우 무시
    if (vsGroupAuthrtSeCd == "900") {
        return;
    }
    
    var condition = "UP_CMMNS_CD_VALUE == '" + vsGroupAuthrtSeCd + "'";
    
    // 그룹권한이 여성가족부, 중앙관리기관, 경찰공무원, 교육부인 경우 단위업무구분코드 필터링 무시
    var vsFstChar = vsGroupAuthrtSeCd.charAt(0);
    if (vsFstChar == "3") {
        condition = condition + " && ADDTNG_MNG_VALUE1 == '" + psCodeVal + "'";
    }
    
    console.log("### condition: " + condition);
    
    var dsAuthrtSeCd = app.lookup("dsAuthrtSeCd");
    dsAuthrtSeCd.setFilter(condition);
    
    console.log("### row_data: ", dsAuthrtSeCd.getRowDataRanged());
}

/**
 * 종사자역할구분코드 조회 (그룹권한구분코드 변경시)
 * 
 * @param {String} psCodeVal  그룹권한구분코드 값
 */
function findEnfsnRoleSeCdByGroupAuthrt(psCodeVal) {
    
    // 기본값 설정
    var _result = "-1";
    
    // 그룹권한구분코드 검색 조건
    var condition = "CMMNS_CD_VALUE == '" + psCodeVal + "'";
    
    /** @type cpr.data.IDataRow */
    var findRow = util.DataSet.findRow(app, "dsGroupAuthrtSeCd", condition, false);
    if (findRow) {
        /** @type String */
        var enfsnRoleSeCdVals = findRow.getValue("ADDTNG_MNG_VALUE3");
        var instTypeSeCd = findRow.getValue("ADDTNG_MNG_VALUE5");
        
        if (!ValueUtil.isNull(enfsnRoleSeCdVals)) {
            var cdValArr = enfsnRoleSeCdVals.split(",");
            if (cdValArr.length > 1) {
                if (cdValArr.indexOf("4") != -1 && cdValArr.indexOf("5") != -1) {
                    // 강사 등 외부인력 (4), 상담사 등 외부인력 (5) 인 경우 첫번째 값으로 설정
                    _result = cdValArr[0];
                }
            } else {
                _result = enfsnRoleSeCdVals;
            }
        }
     }
     
     return _result;
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //OnLoad 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess) {                
                // 검색조건값 설정
                var userId = voInitValue.userId;
                util.DataMap.setValue(app, "dmSearch", "USER_ID", userId);
                
                // 초기데이터 OnLoad - 사용자 권한 정보 조회
                util.Submit.send(app, "subOnload2", function(pbSuccess){
                    if(pbSuccess) {
                        // 표시할 데이터 가공처리
                        var dsUserAuthInfo = app.lookup("dsUserAuthInfo");
                        
                        // 단위업무구분명 설정
                        var untTaskwkSeCd = dsUserAuthInfo.getValue(0, "UNT_TASKWK_SE_CD");
                        var untTaskwkSeNm = "";
                        if (ValueUtil.isNull(untTaskwkSeCd)) {  // 전체 단위업무 (여성가족부, 중앙관리기관)
                            untTaskwkSeNm = "전체";
                        } else {
                            var condition = "CMMNS_CD_VALUE == '" + untTaskwkSeCd + "'";
                            untTaskwkSeNm = util.DataSet.getFindRowValue(app, "dsUnitSystem", condition, "CMMNS_CD_VALUE_NM");    
                        }
                        
                        dsUserAuthInfo.setValue(0, "UNT_TASKWK_SE_NM", untTaskwkSeNm);
                        
                        // 그룹 권한 설정
                        var groupAuthrtSeCd = dsUserAuthInfo.getValue(0, "GROUP_AUTHRT_SE_CD");
                        selectItemByGroupAuthrt("cmbGroupAuthrt", groupAuthrtSeCd);
                        
                        // 권한유형 필터링
                        setFilterByDtlAuthrt("cmbDtlAuthrt", untTaskwkSeCd);
                        
                        // 권한유형 설정
                        var authrtSeCd = dsUserAuthInfo.getValue(0, "AUTHRT_SE_CD");
                        if (ValueUtil.isNull(authrtSeCd)) {
                            app.lookup("cmbDtlAuthrt").selectItem(0);
                        } else {
                            selectItemByDtlAuthrt("cmbDtlAuthrt", authrtSeCd);
                        }
                        
                        util.Control.redraw(app, "grpData");
                    }
                });

            }
        });
    }
}

/*
 * "최종승인" 버튼(btnConfirm)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnConfirmClick(e){
    var btnConfirm = e.control;
    
    // Validation 체크
    
    // 그룹권한 체크
    var groupAuthrtCdVal = util.Control.getValue(app, "cmbGroupAuthrt");
    if (ValueUtil.isNull(groupAuthrtCdVal)) {
        var label = util.Control.getProperty(app, "cmbGroupAuthrt", "fieldLabel");
        util.Msg.alert(app, "WRN-M015", label, null, "알림");
        return;
    }
    
    // 권한유형 체크
    var authrtSeCdVal = util.Control.getValue(app, "cmbDtlAuthrt");
    if (ValueUtil.isNull(authrtSeCdVal)) {
        var label = util.Control.getProperty(app, "cmbDtlAuthrt", "fieldLabel");
        util.Msg.alert(app, "WRN-M015", label, null, "알림");
        return;
    }
    
    // 소속기관번호 (주기관번호) 전달
    var ogdpInstNoVal = util.DataSet.getValue(app, "dsUserAuthInfo", 0, "OGDP_INST_NO");
    
    // 리턴값 설정 및 부모창 전달
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build({
        "OGDP_INST_NO" : ogdpInstNoVal,
        "GROUP_AUTHRT_SE_CD" : groupAuthrtCdVal,
        "AUTHRT_SE_CD" : authrtSeCdVal
        
    });
    app.getHost().returnValue = dmReturn;
    app.close();
}

/*
 * "취소" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * 권한유형 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDtlAuthrtSelectionChange(e){
    var cmbDtlAuthrt = e.control;
    //var enfsnRoleSeCdVal = cmbSysRole.value;
    //console.log("onCmbSysRoleSelectionChange: " + enfsnRoleSeCdVal);
    
    // 그룹 권한 콤보박스 갱신
    //selectItemByGroupAuthrt("cmbGroupAuthrt");
    
    // 그룹 권한 콤보박스 초기화
    //util.Control.reset(app, "cmbGroupAuthrt");
}

/*
 * 그룹권한 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGroupAuthrtSelectionChange(e){
    var cmbGroupAuthrt = e.control;
    var groupAuthrtCdVal = cmbGroupAuthrt.value;
    console.log("onCmbGroupAuthrtSelectionChange: " + groupAuthrtCdVal);
    
    // 종사자역할구분코드 업데이트
    //var enfsnRoleSeCdVal = findEnfsnRoleSeCdByGroupAuthrt(groupAuthrtCdVal);
    //console.log("enfsnRoleSeCdVal: " + enfsnRoleSeCdVal);
    
    // 시스템 사용권한 콤보박스 갱신
    //selectItemBySysRole("cmbDtlAuthrt");
}
