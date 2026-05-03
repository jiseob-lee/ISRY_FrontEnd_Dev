/************************************************
 * @파일명 : AuthrtAplyView.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 2. 19. 오후 5:21:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/************************************************
 * 전역 변수 선언
 ************************************************/
var mbDuplicateInstNo = false;      // 기관추가 및 변경 시 중복 기관번호 체크 유무

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    // 신청 기관 select 초기화
		    var vcAplyInstCmb = app.lookup("cmbAplyInst");
		    vcAplyInstCmb.selectItem(0, true);
            
            var vGrpLayout = app.lookup("grpData").getLayout();  
    
            // 신청 유형 선택
            vGrpLayout.setRowVisible(1, false);
            vGrpLayout.setRowVisible(2, false);
            vGrpLayout.setRowVisible(3, false);
            vGrpLayout.setRowVisible(4, false);
            
            // 컨트롤 값 초기화
            util.Control.reset(app, [
                "cmbAplyType", "cbgUntTaskwkSeCd", "cbgAddOptAuthrt", "grpInstManage", "grpInstAuthrtAply"
            ]);
            
		    // 화면 재갱신 처리
		    app.lookup("grpData").redraw();
		}
	});
}

/**
 * 파일 첨부 전송
 */
function doAtchFileSend() {
    // 파일 업로드 컴포넌트 send 수행
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload.setAppProperty("atcmflClNm", "기관 권한 신청서");
    cmnsinglefileupload.callAppMethod("send", doSave);
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	//if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	//if (!util.validate(app, "grdId")) return false;
	
	// 사용자별 권한 신청 Form 데이터셋 출력
	var dsUserAuthrtAply = app.lookup("dsUserAuthrtAply");
    console.log(dsUserAuthrtAply.getRowDataRanged());
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			var subSave = app.lookup("subSave");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subSave.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "권한신청이 완료되었습니다.";
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                if (resultYn == "Y") {
                    // 사용자별 권한 신청 Form Data 초기화
                    var userId = util.Auth.getUserInfo(app, "USER_ID");
                    initAplyDataSet("dsUserAuthrtAply", userId);
                    
                    // 신청 데이터 조회
                    doList();
                    
                    // 목록창 전환 처리
//                    selectMdiItem();
                }
            });
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
//    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//        
//        /*
//         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
//         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
//         */        
//        /**@type cpr.controls.Dialog*/
//        var dialog = e.control;
//        var returnValue = dialog.returnValue;
//        
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */        
//        if(!ValueUtil.isNull(returnValue)){
//            
//        }
//               
//    }, initValue);   
}

/**
 * 신청 데이터셋 초기화
 * 
 * @param {String} psDataSetId  데이터셋 ID
 * @param {String} psUserId     사용자아이디
 */
function initAplyDataSet(psDataSetId, psUserId) {
    // 신청 데이터셋 초기화 처리
    /** @type cpr.data.DataSet */
    var dataSet = app.lookup(psDataSetId);
    dataSet.clear();
    
    // 초기 데이터 입력
    if (dataSet.getRowCount() == 0) {
        app.lookup(psDataSetId).addRowData({
            "APRV_STTS_SE_CD" : "1",    // 요청상태
            "USER_ID" : psUserId,
            "SYS_MNGR_YN" : "N"
        });
    }
    console.log("=== initAplyDataSet: ", dataSet.getRowDataRanged());
}

/**
 * 그룹권한 필터링
 * 
 * @param {String} psCmbCtrlId      콤보박스 컨트롤 ID
 * @param {any} poDataObj           데이터 Object
 */
function setFilterByGroupAuthrt(psCmbCtrlId, poDataObj) {
    
    /** @type cpr.controls.ComboBox */
    var vcComboBox = app.lookup(psCmbCtrlId);
    
    // 필터 초기화
    vcComboBox.clearFilter();
    
    // 기관명 조회
    /** @type String */
    var vsInstNm = poDataObj["INST_NM"];
    
    // 기관유형구분코드 조회
    //var vsInstTypeSeCd = poDataObj["INST_TYPE_SE_CD"];
    
    // 그룹권한유형 검색 조건
    var condition = "";
    
//     CASE WHEN INST_NM = '여성가족부' THEN 1 
//            WHEN INST_NM = '한국청소년상담복지개발원' THEN 2
//            WHEN (INST_NM LIKE '%'||'경찰서' OR INST_NM LIKE '%'||'경찰청') THEN 4
//            WHEN (INST_NM LIKE '%'||'교육부' OR INST_NM LIKE '%'||'교육청') THEN 5
//            WHEN (INST_NM <> '여성가족부') OR (INST_NM <> '한국청소년상담복지개발원') OR
//                 (INST_NM NOT LIKE '%'||'경찰서' OR INST_NM NOT LIKE '%'||'경찰청') OR 
//                 (INST_NM NOT LIKE '%'||'교육부' OR INST_NM NOT LIKE '%'||'교육청') THEN 3
//        ELSE 9
//       END          AS GET_GROUP_AUTHRT_SE_CD
    /* 
     * GROUP_AUTHRT_SE_CD (그룹권한구분코드) : 추가관리값 정의
     * 
     * ADDTNG_MNG_VALUE1 (지역권한), ADDTNG_MNG_VALUE2 (권한부여역할), ADDTNG_MNG_VALUE3 (종사자역할구분),
     * ADDTNG_MNG_VALUE4 (전용가입구분), ADDTNG_MNG_VALUE5 (기관유형)
     */
    console.log("=== 기관명: " + vsInstNm);
    if (vsInstNm == "여성가족부") {
        condition = "CMMNS_CD_VALUE.charAt(0) == '1'";
    } else if (vsInstNm == "한국청소년상담복지개발원") {
        condition = "CMMNS_CD_VALUE.charAt(0) == '2'";
    } else if (vsInstNm.indexOf("경찰서") != -1 || vsInstNm.indexOf("경찰청") != -1) {
        condition = "CMMNS_CD_VALUE.charAt(0) == '4'";
    } else if (vsInstNm.indexOf("교육부") != -1 || vsInstNm.indexOf("교육청") != -1) {
        condition = "CMMNS_CD_VALUE.charAt(0) == '5'";
    } else {
        // 기타 기관
        condition = "CMMNS_CD_VALUE.charAt(0) == '3'";
    }
    
    console.log("### condition: " + condition);
    var dvGroupAuthrtSeCd = app.lookup("dvGroupAuthrtSeCd");
    
    if (!ValueUtil.isNull(condition)) {
        dvGroupAuthrtSeCd.setFilter(condition);
        console.log("### row_data: ", dvGroupAuthrtSeCd.getRowDataRanged());    
    } else {
        dvGroupAuthrtSeCd.clearFilter();
    }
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
    
    // 필터 초기화
    vcComboBox.clearFilter();
    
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
    var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
    if (vsInstTypeDiv == "3") {
        condition = condition + " && ADDTNG_MNG_VALUE1 == '" + psCodeVal + "'";
    }
    
    console.log("### condition: " + condition);
    var dsAuthrtSeCd = app.lookup("dsAuthrtSeCd");
    
    if (!ValueUtil.isNull(condition)) {
        dsAuthrtSeCd.setFilter(condition);
        console.log("### row_data: ", dsAuthrtSeCd.getRowDataRanged());    
    } else {
        dsAuthrtSeCd.clearFilter();
    }
    
}

/**
 * 콤보박스 목록 데이터 조회
 * 
 * @param {String} psDsName         데이터셋 이름
 * @param {String} psTypeVal        콤보박스유형값
 * @param poReqData                 요청 데이터
 * @param poCallbackFunc            조회후 처리할 콜백
 */
function doComboDataList(psDsName, psTypeVal, poReqData, poCallbackFunc) {
    // 요청 데이터맵 초기화
    util.DataMap.clear(app, "dmCmbSrch");
    
    // 대상 데이터셋 설정
    util.DataMap.setValue(app, "dmCmbSrch", "DS_NAME", psDsName);
    util.DataMap.setValue(app, "dmCmbSrch", "CMB_TYPE_VAL", psTypeVal);
    
    // 요청 데이터 설정
    if (poReqData != undefined) {
        for (var key in poReqData) {
            util.DataMap.setValue(app, "dmCmbSrch", key, poReqData[key]);
        }
    }
    
    // 콤보박스 데이터 조회
    util.Submit.send(app, "subComboLoad", function(pbSuccess) {
        if (pbSuccess) {
            // 콜백이 존재시 콜백함수 호출       
            if (typeof poCallbackFunc == "function") {
                poCallbackFunc(pbSuccess);
            }
            
            app.lookup("grpData").redraw();
        }
    });
}

/**
 * 지역 (시/군/구) 존재여부 확인
 * 
 * @param psDataSetId  콤보 데이터셋 ID
 */
function check_rgnSggExist(psDataSetId) {
    var result = true;
    
    /** @type cpr.data.DataSet */
    var dsSgg = app.lookup(psDataSetId);
    dsSgg.getRowDataRanged().forEach(function(row){
        var sggNm = row["SGG_NM"];
        if (sggNm.indexOf("*") >= 0) {
            result = false;
        }
    });
    
    return result;
}

/**
 * 시도 및 시도수행기관 검색여부 확인
 * 
 * @param psDataSetId  콤보 데이터셋 ID
 */
function check_srchSidoInst(psDataSetId) {
    var result = false;
    
    /** @type cpr.data.DataSet */
    var dsSido = app.lookup(psDataSetId);
    dsSido.getRowDataRanged().forEach(function(row){
        // 기관유형구분코드 목록에서 시도 및 시도수행기관 찾기
        var instTypeSeCds = row["INST_TYPE_SE_CDS"];
        var arr = instTypeSeCds.split("|");    // 구분자로 분할하여기관유형구분코드 목록 만들기
        var findSidoInstCds = arr.filter(function(code){
            return code == "2" || code == "5";
        });
        result = (findSidoInstCds != undefined);
    });
    
    return result;
}

/**
 * 기타 입력 Visible 설정 (콤보박스)
 * 
 * @param {String} psGrpId    rowVisible 그룹 아이디
 * @param {String} psCmbId    selectionChange 콤보박스 아이디
 * @param {String} psIpbId    기타입력할 인풋박스 아이디
 */
function setEtcInputVisible(psGrpId, psCmbId, psIpbId) {
    
    var vcFormLayout = app.lookup(psGrpId).getLayout();
    var vsCmbVal = app.lookup(psCmbId).value;
    
    if (psGrpId == "grp4") {           // 부서 선택 콤보박스 영역
        /* 기관의부서코드 기타000 기타내용 입력 */
        if ("000" == vsCmbVal) {
            vcFormLayout.setColumnVisible(1, true);
            util.Control.setVisible(app, true, psIpbId);
            
            app.lookup(psIpbId).userAttr("requried", "Y");
        } else {
            vcFormLayout.setColumnVisible(1, false);
            util.Control.setVisible(app, false, psIpbId);
            
            app.lookup(psIpbId).userAttr("requried", "N");
        }
        
    } else if (psGrpId == "grp13") {   // 직위 선택 콤보박스 영역
        /* 직위의기타코드 99 기타내용 입력시 */
        if ("99" == vsCmbVal) {
            vcFormLayout.setColumnVisible(1, true);
            util.Control.setVisible(app, true, psIpbId);
            
            app.lookup(psIpbId).userAttr("requried", "Y");
        } else {
            vcFormLayout.setColumnVisible(1, false);
            util.Control.setVisible(app, false, psIpbId);
            
            app.lookup(psIpbId).userAttr("requried", "N");
        }
    }
    
    util.Control.redraw(app, psGrpId);
}

/**
 * 부서 및 직위 선택 Form Visible 설정
 * 
 * @param {String}  psGrpId     rowVisible 그룹 아이디
 * @param {Boolean} pbVisible   표시 여부
 */
function setDeptJbpsFormVisible(psGrpId, pbVisible) {
    // 부서 및 직위 선택 Layout 조회
    /** @type cpr.controls.layouts.FormLayout */
    var vcFormLayout = app.lookup(psGrpId).getLayout();
    
    // 신청 유형 조회
    var aplyTypeSeCd = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "APLY_TYPE_SE_CD");
    if (aplyTypeSeCd == "06") {     // 기관변경신청
        // 주기관 여부 조회
        var vsMaistYn = util.DataMap.getValue(app, "dmSelectAplyInst", "MAIST_YN");
        if (vsMaistYn == "Y") {
            // 부서 및 직위 선택 Layout 표시여부 설정
            vcFormLayout.setRowVisible(2, pbVisible);
        } else {
            // 부서 및 직위 선택 Layout 미표시
            vcFormLayout.setRowVisible(2, false);
        }
    } else {
        // 부서 및 직위 선택 Layout 미표시
        vcFormLayout.setRowVisible(2, false);
    }
}

/**
 * 목록창 전환
 */
function selectMdiItem() {
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
}

/**
 * 변경사항을 체크합니다.
 * 
 * @param {any} voChangeData  변경된 데이터 객체 (Object)
 * @return {Boolean} 변경유무
 */
function _isModified(voChangeData) {

    var dmSelectAplyInst = app.lookup("dmSelectAplyInst");
    
    var voBeforeData = {
        "groupAuthrtSeCd" : dmSelectAplyInst.getValue("GROUP_AUTHRT_SE_CD"),
        "authrtSeCd" : dmSelectAplyInst.getValue("AUTHRT_SE_CD"),
    };
    
    var isModified = false;
    var vnChangeCnt = 0;

    var vaBeforeKeys = Object.keys(voBeforeData);
    var vaChangeKeys = Object.keys(voChangeData);
    
    vaBeforeKeys.forEach(function(key) {
        if (voBeforeData[key] != voChangeData[key]) {
            vnChangeCnt++;
        }
    });
    isModified = vnChangeCnt > 0;
    
    return isModified;
}

/**
 * 단위업무 메뉴권한 값 체크
 */
function _isEmptyByUntTaskwkMenuAuthrt() {
    var isEmpty = true;
    
    var untTaskwkMenuAuthrtCn = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "UNT_TASKWK_MENU_AUTHRT_CN");
    if (!ValueUtil.isNull(untTaskwkMenuAuthrtCn)) {
        var untTaskwkMenuAuthrtData = JSON.parse(untTaskwkMenuAuthrtCn);
        if (untTaskwkMenuAuthrtData) {
            /** @type Array */
            var voItems = untTaskwkMenuAuthrtData.items;
            if (voItems && voItems.length > 0) {
                isEmpty = false;
            }
        }
    }
    
    return isEmpty;
    
}

/**
 * 단위업무 메뉴권한 활성화 여부 체크
 * 
 * @return {Boolean} 활성화 여부
 */
function _isUntTaskwkMenuAuthrtEnabled() {
    // 선택된 신청 기관 데이터맵 조회
    var dmSelectAplyInst = app.lookup("dmSelectAplyInst");
    
    // 단위업무 메뉴신청 표시 조건 (여가부/중앙관리기관:한국청소년상담복지개발원/시도 시군구 수행기관:도청 시청 군청 구청)
    var vsInstTypeSeCd = dmSelectAplyInst.getValue("INST_TYPE_SE_CD");
    var vsUntTaskwkSeCd = dmSelectAplyInst.getValue("UNT_TASKWK_SE_CD");
    var vsInstNm = dmSelectAplyInst.getValue("INST_NM");
    
    if (vsInstTypeSeCd == "1" /* 여성가족부 */
            || (vsInstTypeSeCd == "4" /* 중앙관리기관 */ && vsInstNm == "한국청소년상담복지개발원")
            || (vsUntTaskwkSeCd == "U01" /* 지자체청소년안전망 */ 
                && (vsInstTypeSeCd == "5" || vsInstTypeSeCd == "8"))   /* 시도 및 시군구 수행기관 */
    ) {
        return true;
    }
    return false;
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 세션에서 사용자아이디 조회
    var userId = util.Auth.getUserInfo(app, "USER_ID");
    
    // 신청 데이터셋 초기화
    initAplyDataSet("dsUserAuthrtAply", userId);
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    // 검색 조건 설정
		    util.DataMap.setValue(app, "dmSearch", "DS_NAME", "dsAplyInstList");
		    util.DataMap.setValue(app, "dmSearch", "USER_ID", userId);
		    
		    // 신청 기관 목록 (콤보박스) 조회
			doList();
		}
	});
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAplyInstSelectionChange(e){
    console.log("### onCmbAplyInstSelectionChange");
    var cmbAplyInst = e.control;
    
    // 데이터셋 업데이트 (기관번호)
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "INST_NO", cmbAplyInst.value);
    
    // 선택된 신청 기관 데이터맵 업데이트
    var dmSelectAplyInst = app.lookup("dmSelectAplyInst");
    
    var condition = "INST_NO == '" + cmbAplyInst.value + "'";
    /** @type cpr.data.IDataRow */
    var findRow = util.DataSet.findRow(app, "dsAplyInstList", condition);
    if (findRow) {
        dmSelectAplyInst.build(findRow.getRowData());   
        console.log(dmSelectAplyInst.getDatas());
        
        // 단위 업무명 설정 (임시)
        findRow = util.DataSet.findRow(app, "dsUnitSystem", "CMMNS_CD_VALUE == '" + dmSelectAplyInst.getValue("UNT_TASKWK_SE_CD") +  "'")
        if (findRow) {
            util.Control.setValue(app, "optUntTaskwkTxt", findRow.getValue("CMMNS_CD_VALUE_NM"));
            util.Control.setVisible(app, true, "optUntTaskwkTxt");    
        } else {
            util.Control.setValue(app, "optUntTaskwkTxt", "");
            util.Control.setVisible(app, false, "optUntTaskwkTxt");
        }
        
        // 주기관 여부 설정
        var vsMaistYn = dmSelectAplyInst.getValue("MAIST_YN");
        if (vsMaistYn == "Y") {
            util.Control.setValue(app, "optMaistTxt", "예");
        } else {
            util.Control.setValue(app, "optMaistTxt", "아니요");
        }
        
        // 시스템관리자 여부 설정
        var vsSysMngrYn = dmSelectAplyInst.getValue("SYS_MNGR_YN");
        if (vsSysMngrYn == "Y") {
            util.Control.setValue(app, "optSysMngrTxt", "예");
        } else {
            util.Control.setValue(app, "optSysMngrTxt", "아니요");
        }
        
        // 그룹권한 문구 설정
        findRow = util.DataSet.findRow(app, "dsGroupAuthrtSeCd", "CMMNS_CD_VALUE == '" + dmSelectAplyInst.getValue("GROUP_AUTHRT_SE_CD") +  "'")
        if (findRow) {
            util.Control.setValue(app, "optGroupAuthrtTxt", findRow.getValue("CMMNS_CD_VALUE_NM"));
        } else {
            util.Control.setValue(app, "optGroupAuthrtTxt", "");
        }
        
        // 권한유형 문구 설정
        findRow = util.DataSet.findRow(app, "dsAuthrtSeCd", "CMMNS_CD_VALUE == '" + dmSelectAplyInst.getValue("AUTHRT_SE_CD") +  "'")
        if (findRow) {
            util.Control.setValue(app, "optAuthrtTxt", findRow.getValue("CMMNS_CD_VALUE_NM"));
        } else {
            util.Control.setValue(app, "optAuthrtTxt", "");
        }
        
        // 신청유형 콤보 변경
        var condition = "";
        
        // 사업담당자 표시 조건 (그룹권한구분코드 200,300번대에만 표시)
        var vsGroupAuthrtSeCd = dmSelectAplyInst.getValue("GROUP_AUTHRT_SE_CD");
        var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
        var vsRoleDiv = vsGroupAuthrtSeCd.charAt(1);
        
        /* 중앙관리기관 및 기관이 아닌경우 */ 
        if (vsInstTypeDiv != "2" && vsInstTypeDiv != "3") {
            condition = "CMMNS_CD_VALUE != '03'";
        }
        
        // 단위업무 메뉴신청 표시 조건 (여가부/중앙관리기관/시도 시군구 수행기관)
        // 2023.03.13 - 여성가족부/중앙관리기관의 총괄관리자만 신청가능
        var vbUntTaskwkMenuDisabled = false;
        if (vsInstTypeDiv == "1" || vsInstTypeDiv == "2") {
            // 여가부/중앙관리기관
            if (vsRoleDiv != "1") {
                vbUntTaskwkMenuDisabled = true;
            }
        } else {
            vbUntTaskwkMenuDisabled = true;
        }
        
        if (vbUntTaskwkMenuDisabled) {
            if (condition != "") {
                condition = condition + " && CMMNS_CD_VALUE != '05'";
            } else {
                condition = "CMMNS_CD_VALUE != '05'";    
            }
        }
        
        // 2023.04.12 - 주기관이 여성가족부/중앙관리기관(개발원) 인 경우 기관추가신청/기관삭제신청 미표시    
        if (vsInstTypeDiv == "1" || vsInstTypeDiv == "2") {
            if (vsMaistYn == "Y") {
                if (condition != "") {
                    condition = condition + " && CMMNS_CD_VALUE != '07' && CMMNS_CD_VALUE != '08'";
                } else {
                    condition = "CMMNS_CD_VALUE != '07' && CMMNS_CD_VALUE != '08'";    
                }    
            }
        }
        
        // 선택된 신청 기관의 권한 상세정보 표시
        var vcAuthrtDescLayout = app.lookup("grpAurhrtDesc").getLayout();
        if (!vcAuthrtDescLayout.isRowVisible(0)) {
            vcAuthrtDescLayout.setRowVisible(0, true);
        }
        
        /** @type cpr.controls.ComboBox */
        var cmbAplyType = app.lookup("cmbAplyType");
        
        // 신청 유형 콤보박스 필터링 처리
        if (!ValueUtil.isNull(condition)) {
            cmbAplyType.setFilter(condition);
        } else {
            cmbAplyType.clearFilter();
        }
        
        // 선택된 신청유형 초기화
        cmbAplyType.clearSelection(false);
        cmbAplyType.selectItem(0, false);
        
        // 강제 selection-change 실행
        util.Control.dispatchEvent(app, "cmbAplyType", "selection-change");
        
        // 2023.05.10 (Myeong.Jae.Cheol) : 신청기관이 단위업무가 지자체청소년안정망 이면서
        // 기관 유형이 시도, 시군구 기관 AND (총괄관리자 OR 기관관리자) 인 경우 단위업무 메뉴권한은
        // 디딤, 드림, 이주배경, 내일이룸, 사이버상담 등 선택 못하게 비활성화 처리
        var vcCbgUntTaskwkSeCd = app.lookup("cbgUntTaskwkSeCd");
        
        if (vsInstTypeDiv == "1" || vsInstTypeDiv == "2") {     // 여성가족부 및 중앙관리기관 (개발원)
            condition = app.lookup("dvUnitSystem").getFilter();
            vcCbgUntTaskwkSeCd.colCount = 5;
        } else {
            var vsUntTaskwkSeCd = dmSelectAplyInst.getValue("UNT_TASKWK_SE_CD");
            var vsInstTypeSeCd = dmSelectAplyInst.getValue("INST_TYPE_SE_CD");
            
            if (vsUntTaskwkSeCd == "U01" && (vsInstTypeSeCd == "5" || vsInstTypeSeCd == "8")) {
                condition = app.lookup("dvLocalUnitSystem").getFilter();
                vcCbgUntTaskwkSeCd.colCount = 3;
            } else {
                condition = "";
            }
        }
        
        // 단위업무 메뉴권한 체크박스 데이터셋 필터 변경
        if (!ValueUtil.isNull(condition)) {
            vcCbgUntTaskwkSeCd.dataSet.setFilter(condition);    
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAplyTypeSelectionChange(e){
    console.log("### onCmbAplyTypeSelectionChange");
    /** @type cpr.controls.ComboBox */
    var cmbAplyType = e.control;
    
    var vGrpLayout = app.lookup("grpData").getLayout();  
    var vGrpInstManLayout = app.lookup("grpInstManage").getLayout();
    
    console.log("=== 신청유형값: " + cmbAplyType.value);
    
    // 선택된 신청 기관 데이터맵 조회
    var dmSelectAplyInst = app.lookup("dmSelectAplyInst");
    
    // Layout 리셋처리
    util.Control.reset(app, ["grpUntSysMenuAuth", "grpAddOptAuthrt"]);
    
    // 단위업무 메뉴신청 초기화
    app.lookup("cbgUntTaskwkSeCd").clearSelection();
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "UNT_TASKWK_MENU_AUTHRT_CN", "");
    
    // 추가 옵션 권한 - 시스템 관리자 체크박스 ReadOnly 해체
    util.Control.setReadOnly(app, false, "cbgAddOptAuthrt");
    
    // 시스템 관리자 옵션 초기화
//    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "SYS_MNGR_YN", "N");
    var vsSysMngrYn = dmSelectAplyInst.getValue("SYS_MNGR_YN");
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "SYS_MNGR_YN", vsSysMngrYn);
    
    // 단위업무 선택 활성화
    util.Control.setEnable(app, true, "cmbUntTaskwk");
    
    // 권한유형 선택 활성화
    util.Control.setEnable(app, true, "cmbDtlAuthrt");

    // 기관변경 Form Layoyt Row Visible 초기화
    vGrpInstManLayout.setRowVisible(0, true);
    vGrpInstManLayout.setRowVisible(1, true);
    vGrpInstManLayout.setRowVisible(2, true);
    vGrpInstManLayout.setRowVisible(2, true);
    
    // 권한 유형 필터링 초기화
    app.lookup("dsAuthrtSeCd").clearFilter();
    
    var condition =  "";
    var vsCdValueNm = "";
    
    // 신청 기관에 따른 권한 신청 데이터셋 설정
    var vsGroupAuthrtSeCd = dmSelectAplyInst.getValue("GROUP_AUTHRT_SE_CD");
    
    condition = "CMMNS_CD_VALUE == '" + vsGroupAuthrtSeCd + "'";
    vsCdValueNm = util.DataSet.getFindRowValue(app, "dsGroupAuthrtSeCd", condition, "CMMNS_CD_VALUE_NM");
    console.log("=== 그룹권한구분코드: " + vsGroupAuthrtSeCd + " (" + vsCdValueNm + ")");
    
    var vsAuthrtSeCd = dmSelectAplyInst.getValue("AUTHRT_SE_CD");
    
    condition = "CMMNS_CD_VALUE == '" + vsAuthrtSeCd + "'";
    vsCdValueNm = util.DataSet.getFindRowValue(app, "dsAuthrtSeCd", condition, "CMMNS_CD_VALUE_NM");
    console.log("=== 권한구분코드: " + vsAuthrtSeCd + " (" + vsCdValueNm + ")");
    
    var vsUntTaskwkSeCd = dmSelectAplyInst.getValue("UNT_TASKWK_SE_CD");
    
    condition = "CMMNS_CD_VALUE == '" + vsUntTaskwkSeCd + "'";
    vsCdValueNm = util.DataSet.getFindRowValue(app, "dsUnitSystem", condition, "CMMNS_CD_VALUE_NM");
    console.log("=== 단위업무구분코드: ", vsUntTaskwkSeCd + " (" + vsCdValueNm + ")");
    
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "GROUP_AUTHRT_SE_CD", vsGroupAuthrtSeCd);
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "AUTHRT_SE_CD", vsAuthrtSeCd);
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "UNT_TASKWK_SE_CD", vsUntTaskwkSeCd);
    
    // 권한 역할 신청
    if (ValueUtil.isNull(cmbAplyType.value)) {
        // 신청 유형 선택
        vGrpLayout.setRowVisible(0, false);
        vGrpLayout.setRowVisible(1, false);
        vGrpLayout.setRowVisible(2, false);
        vGrpLayout.setRowVisible(3, false);
        
        util.Control.reset(app, "optAplyTypeDesc");
    } else {
        vGrpLayout.setRowVisible(3, true);
        
        // 신청 유형 Description (임시)
        /** @type cpr.data.IDataRow */
        var findRow = util.DataSet.findRow(app, "dsAplyTypeSeCd", "CMMNS_CD_VALUE == '" + cmbAplyType.value +  "'")
        if (findRow) {
            /** @type String */
            var vsDesc = findRow.getValue("ADDTNG_MNG_VALUE1");
            if (!ValueUtil.isNull(vsDesc)) {
                console.log(vsDesc);
                vsDesc = vsDesc.replace(/\\n+/g, "&#10;");  // XML 개행문자로 변환해야 함!
                //vsDesc = vsDesc.replace(/\\n+/g, " : ");    
            }
            // 신청 유형 Description 설정
            util.Control.setValue(app, "optAplyTypeDesc", vsDesc);
        }
        
        // 그룹권한이 여성가족부, 중앙관리기관, 경찰공무원, 교육부인 경우 단위업무구분코드 필터링 무시
        var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
        console.log("vsInstTypeDiv: " + vsInstTypeDiv);
        
        var vsUntTaskwkSeCd = dmSelectAplyInst.getValue("UNT_TASKWK_SE_CD");
        console.log("=== 단위업무구분코드: " + vsUntTaskwkSeCd);
        if (vsInstTypeDiv != "3") { 
            vsUntTaskwkSeCd = "U00";
        }
        
        switch(cmbAplyType.value){
            case "01" :  {  // 총괄관리자
                vsGroupAuthrtSeCd = vsInstTypeDiv + "10";
                // 권한구분코드 구조: (그룹권한코드 + 단위업무구분코드 숫자 (주자리) + '00')
                vsAuthrtSeCd = vsGroupAuthrtSeCd + vsUntTaskwkSeCd.replace("U", "") + "00"; 
            }
                break;
            case "02" : {   // 기관관리자
                vsGroupAuthrtSeCd = vsInstTypeDiv + "20";
                // 권한구분코드 구조: (그룹권한코드 + 단위업무구분코드 숫자 (주자리) + '00')
                vsAuthrtSeCd = vsGroupAuthrtSeCd + vsUntTaskwkSeCd.replace("U", "") + "00";
            }
                break;
            case "03" : {   // 사업담당자
                vsGroupAuthrtSeCd = vsInstTypeDiv + "30";
                // 권한구분코드 구조: (그룹권한코드 + 단위업무구분코드 숫자 (주자리) + '00')
                vsAuthrtSeCd = vsGroupAuthrtSeCd + vsUntTaskwkSeCd.replace("U", "") + "00";
            }
                break;
            case "04" : {   // 시스템관리자
                // 추가 옵션 권한 - 시스템 관리자 체크박스 ReadOnly 설정
                util.Control.setReadOnly(app, true, "cbgAddOptAuthrt");
                util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "SYS_MNGR_YN", "Y");    
            }
               break;
            default : {
                if (cmbAplyType.value == "06" || cmbAplyType.value == "07") {
                    // 기관변경신청 및 기관추가신청
                    vsGroupAuthrtSeCd = "";
                    vsAuthrtSeCd = "";
                }          
            }
               break;
        }
        
        // 권한 변경일 시, binding 된 그룹권한구분코드와 권한구분코드를 업데이트 한다.
        var voChangeData = {
            "groupAuthrtSeCd" : vsGroupAuthrtSeCd,
            "authrtSeCd" : vsAuthrtSeCd,
        };
        
        if (_isModified(voChangeData)) {
            if (!ValueUtil.isNull(vsGroupAuthrtSeCd)) {
                condition = "CMMNS_CD_VALUE == '" + vsGroupAuthrtSeCd + "'";
                vsCdValueNm = util.DataSet.getFindRowValue(app, "dsGroupAuthrtSeCd", condition, "CMMNS_CD_VALUE_NM");
                console.log("=== 변경된 그룹권한구분코드: " + vsGroupAuthrtSeCd + " (" + vsCdValueNm + ")");    
            }
            
            if (!ValueUtil.isNull(vsAuthrtSeCd)) {
                condition = "CMMNS_CD_VALUE == '" + vsAuthrtSeCd + "'";
                vsCdValueNm = util.DataSet.getFindRowValue(app, "dsAuthrtSeCd", condition, "CMMNS_CD_VALUE_NM");
                console.log("=== 변경된 권한구분코드: " + vsAuthrtSeCd + " (" + vsCdValueNm + ")");
            }
            
            util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "GROUP_AUTHRT_SE_CD", vsGroupAuthrtSeCd);
            util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "AUTHRT_SE_CD", vsAuthrtSeCd);
        }
        
        if (cmbAplyType.value == "01" || cmbAplyType.value == "02") {
            // 총괄관리자 및 기관관리자
            
            // 단위업무 메뉴신청 표시 조건 (여가부/중앙관리기관:한국청소년상담복지개발원/시도 시군구 수행기관:도청 시청 군청 구청)
            if (_isUntTaskwkMenuAuthrtEnabled()) {
                vGrpLayout.setRowVisible(0, true);
            } else {
                vGrpLayout.setRowVisible(0, false);
            }
            
            vGrpLayout.setRowVisible(1, true);
            vGrpLayout.setRowVisible(2, false);
        } else if (cmbAplyType.value == "03") {
            // 사업담당자
            vGrpLayout.setRowVisible(0, false);
            vGrpLayout.setRowVisible(1, true);
            vGrpLayout.setRowVisible(2, true);
            
            // 단위업무 선택 비활성화
            util.Control.setEnable(app, false, "cmbUntTaskwk");
            
            // 권한구분유형 콤보박스 표시
            vGrpInstManLayout.setRowVisible(0, true);
            vGrpInstManLayout.setRowVisible(1, false);
            vGrpInstManLayout.setRowVisible(2, false);
            vGrpInstManLayout.setRowVisible(3, true);
            
            // 권한 구분 비활성화 처리 (그룹권한)
            util.Control.setEnable(app, false, "cmbGroupAuthrt");
            
            // 권한유형 필터링
            var vsUntTaskwkSeCd = util.DataMap.getValue(app, "dmSelectAplyInst", "UNT_TASKWK_SE_CD");
            setFilterByDtlAuthrt("cmbDtlAuthrt", vsUntTaskwkSeCd);
            
            // 권한유형 필터링 후 사업담당자 여러개인 경우 콤보박스 선택할 수 있게 설정
            var authrtSeCdRowCnt = util.DataSet.getRowCount(app, "dsAuthrtSeCd");
            if (authrtSeCdRowCnt > 1) {     // 응용3팀 대응
                util.Control.setEnable(app, true, "cmbDtlAuthrt");
            } else {
                util.Control.setEnable(app, false, "cmbDtlAuthrt");
            }
            
            // 권한구분코드 기본값 설정
            var vsAuthrtSeCd = util.DataMap.getValue(app, "dmSelectAplyInst", "AUTHRT_SE_CD");
            app.lookup("cmbDtlAuthrt").selectItemByValue(vsAuthrtSeCd);
            // 강제 selection-change 실행
            //util.Control.dispatchEvent(app, "cmbDtlAuthrt", "selection-change");
        } else if (cmbAplyType.value == "04") {
            // 시스템관리자
            vGrpLayout.setRowVisible(0, false);
            vGrpLayout.setRowVisible(1, true);
            vGrpLayout.setRowVisible(2, false);
        } else if (cmbAplyType.value == "05") {
            // 단위업무 메뉴신청
            vGrpLayout.setRowVisible(0, true);
            vGrpLayout.setRowVisible(1, true);
            vGrpLayout.setRowVisible(2, false);
        } else if (cmbAplyType.value == "06" || cmbAplyType.value == "07") {
            // 기관변경신청, 기관추가신청
            vGrpLayout.setRowVisible(0, false);
            vGrpLayout.setRowVisible(1, false);
            vGrpLayout.setRowVisible(2, true);
            
            // 콤보박스 selection 초기화
            var cmbUntTaskwk = app.lookup("cmbUntTaskwk");
            console.log('=== 단위업무 ComboBox selection value: ', cmbUntTaskwk.value);
            // 강제 selection-change 실행
            util.Control.dispatchEvent(app, "cmbUntTaskwk", "selection-change");
                
            var cmbRgnSido = app.lookup("cmbRgnSido");
            console.log('=== 지역(시/도) ComboBox selection value: ', cmbRgnSido.value);
            
            var cmbRgnSgg = app.lookup("cmbRgnSgg");
            console.log('=== 지역(시/군/구) ComboBox selection value: ', cmbRgnSgg.value);
            
            util.Control.setEnable(app, false, "cmbRgnSgg");
            
            var cmbRgnInst = app.lookup("cmbRgnInst");
            console.log('=== 지역(기관) ComboBox selection value: ', cmbRgnInst.value);
            
            util.Control.setEnable(app, false, "cmbRgnInst");
            
            // 부서 및 직위 선택 Layout 숨김
            setDeptJbpsFormVisible("grpInstManage", false);
        } else if (cmbAplyType.value == "08") {
            // 기관삭제신청
            vGrpLayout.setRowVisible(0, false);
            vGrpLayout.setRowVisible(1, false);
            vGrpLayout.setRowVisible(2, false);
        }
    }
    
    // 화면 재갱신 처리
    app.lookup("grpAddOptAuthrt").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbUntTaskwkSelectionChange(e){
    console.log("=== onCmbUntTaskwkSelectionChange");
    var cmbUntTaskwk = e.control;
    
    // 권한유형 필터링
    setFilterByDtlAuthrt("cmbDtlAuthrt", cmbUntTaskwk.value);
    
    // 선택된 신청 기관의 단위업무구분코드와 다르면 권한유형 콤보박스 selection 초기화
    var currUntTaskwkSeCd = util.DataMap.getValue(app, "dmSelectAplyInst", "UNT_TASKWK_SE_CD");
    if (currUntTaskwkSeCd != cmbUntTaskwk.value) {
        app.lookup("cmbDtlAuthrt").selectItem(0);
    }
    
    // 지역 (시/도) 콤보박스 데이터 조회
    doComboDataList("dsCmbSido", "RGN_SIDO", { 
        "UNT_TASKWK_SE_CD" : cmbUntTaskwk.value
    }, function(pbSuccess) {
        if (pbSuccess) {
            // 지역 (시/도) 콤보박스 초기화
            var cmbRgnSido = app.lookup("cmbRgnSido");
            cmbRgnSido.clearSelection(false);
            cmbRgnSido.selectItem(0);
        }
    });
    
    // 직위구분코드 데이터 조회
    var dsCommParam = app.lookup("dsCommParam");
    dsCommParam.clear();
    
    dsCommParam.addRowData({
        "CMMNS_ID": "JBPS_SE_CD",
        "UNIT_CODE": cmbUntTaskwk.value,
        "DS_NAME": "dsJbgdSeCd"
    });
    
    /* 단위업무별 공통코드 목록 조회 서브미션 호출 */
    util.Submit.send(app, "subCommCodeByUnitSystem", function(pbSuccess) {
        if (pbSuccess) {
            // 직위 선택 콤보박스 초기화
            app.lookup("cmbJbgdSeCd").selectItem(0);
            
            // 직위 선택 콤보박스 - 'selection-change' 실행
            util.Control.dispatchEvent(app, "cmbJbgdSeCd", "selection-change");
        }
    });
    
    // 선택된 신청유형 조회
    var vsAplyTypeVal = util.Control.getValue(app, "cmbAplyType");
    
    // 기관변경신청, 기관추가신청 일때 
    if (vsAplyTypeVal == "06" || vsAplyTypeVal == "07") {
        // 권한 구분 비활성화 처리 및 selection 초기화
        util.Control.setEnable(app, false, ["cmbGroupAuthrt", "cmbDtlAuthrt"]);
        
        app.lookup("cmbGroupAuthrt").selectItem(0);
        app.lookup("cmbDtlAuthrt").selectItem(0);    
    }
}

/*
 * "신청" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 신청기관 체크
    var aplyInstNoVal = util.Control.getValue(app, "cmbAplyInst");
    if (ValueUtil.isNull(aplyInstNoVal)) {
        var label = util.Control.getProperty(app, "cmbAplyInst", "fieldLabel");
        util.Msg.alert(app, "WRN-M015", label, null, "알림");
        return;
    }
    
    // 신청유형 체크
    var aplyTypeVal = util.Control.getValue(app, "cmbAplyType");
    if (ValueUtil.isNull(aplyTypeVal)) {
        var label = util.Control.getProperty(app, "cmbAplyType", "fieldLabel");
        util.Msg.alert(app, "WRN-M015", label, null, "알림");
        return;
    }
    
    // 신청유형별 Validation 체크
    if (aplyTypeVal == "01" || aplyTypeVal == "02") {
        // 총괄관리자 및 기관관리자
        
        // 단위업무 메뉴권한 체크
        var vGrpLayout = app.lookup("grpData").getLayout();
        if (vGrpLayout.isRowVisible(0)) {
            if (_isEmptyByUntTaskwkMenuAuthrt()) {
                console.log(app.lookup("dsUserAuthrtAply").getRowDataRanged());
                
                var label = util.Control.getProperty(app, "cbgUntTaskwkSeCd", "fieldLabel");
                var message = label + "이(가) 선택되지 않았습니다.\n계속 진행하시겠습니까?";
                util.Msg.confirm(app, message, null, doAtchFileSend, null, "알림");
                return;
            }
        }   
        
    } else if (aplyTypeVal == "03") {
        // 사업담당자
        
        // 그룹권한 체크
        var vsGroupAuthrtSeCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "GROUP_AUTHRT_SE_CD");
        if (ValueUtil.isNull(vsGroupAuthrtSeCdVal)) {
            var label = util.Control.getProperty(app, "cmbGroupAuthrt", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
        
        // 권한유형 체크
        var vsAuthrtSeCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "AUTHRT_SE_CD");
        if (ValueUtil.isNull(vsAuthrtSeCdVal)) {
            var label = util.Control.getProperty(app, "cmbDtlAuthrt", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
    } else if (aplyTypeVal == "04") {
        // 시스템관리자
    } else if (aplyTypeVal == "05") {
        // 단위업무 메뉴신청
        if (_isEmptyByUntTaskwkMenuAuthrt()) {
            var label = util.Control.getProperty(app, "cbgUntTaskwkSeCd", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
    } else if (aplyTypeVal == "06" || aplyTypeVal == "07") {
        // 기관변경신청, 기관추가신청
        
        // 기관번호 체크
        var vsAddtngChgInstNoVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_INST_NO"); 
        if (ValueUtil.isNull(vsAddtngChgInstNoVal)) {
            var label = util.Control.getProperty(app, "cmbRgnInst", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
        
        // 그룹권한 체크
        var vsGroupAuthrtSeCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "GROUP_AUTHRT_SE_CD");
        if (ValueUtil.isNull(vsGroupAuthrtSeCdVal)) {
            var label = util.Control.getProperty(app, "cmbGroupAuthrt", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
        
        // 권한유형 체크
        var vsAuthrtSeCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "AUTHRT_SE_CD");
        if (ValueUtil.isNull(vsAuthrtSeCdVal)) {
            var label = util.Control.getProperty(app, "cmbDtlAuthrt", "fieldLabel");
            util.Msg.alert(app, "WRN-M015", label, null, "알림");
            return;
        }
        
        // 부서코드 및 직위 체크 (기관변경신청, 주기관 일때)
        if (aplyTypeVal == "06") {     // 기관변경신청
            // 주기관 여부 조회
            var vsMaistYn = util.DataMap.getValue(app, "dmSelectAplyInst", "MAIST_YN");
            if (vsMaistYn == "Y") {
                // 부서코드 체크
                var vsDeptCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_OGDP_DEPT_CD");
                if (ValueUtil.isNull(vsDeptCdVal)) {
                    var label = util.Control.getProperty(app, "cmbInstDept", "fieldLabel");
                    util.Msg.alert(app, "WRN-M015", label, null, "알림");
                    return;
                }
                console.log("=== 부서코드: " + vsDeptCdVal);
                
                // 부서 - 기타 입력 체크
                var vsRequried = util.Control.getUserAttr(app, "ipbEtcDeptNm", "requried");
                console.log("부서 - 기타 입력 requried: " + vsRequried);
                if (vsRequried == "Y") {
                    var vsDeptNmVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_OGDP_DEPT_NM");
                    if (ValueUtil.isNull(vsDeptNmVal)) {
                        var label = util.Control.getProperty(app, "ipbEtcDeptNm", "fieldLabel");
                        util.Msg.alert(app, "WRN-M013", label, function() {
                            app.lookup("ipbEtcDeptNm").focus();
                        }, "알림");
                        return;
                    }
                }
                
                // 직위구분코드 체크
                var vsJbpsSeCdVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_JBPS_SE_CD");
                if (ValueUtil.isNull(vsJbpsSeCdVal)) {
                    var label = util.Control.getProperty(app, "cmbJbgdSeCd", "fieldLabel");
                    util.Msg.alert(app, "WRN-M015", label, null, "알림");                    
                    return;
                }
                console.log("=== 직위구분코드: " + vsJbpsSeCdVal);
                
                // 직위 - 기타 입력 체크
                vsRequried = util.Control.getUserAttr(app, "ipbEtcJdgdNm", "requried");
                console.log("직위 - 기타 입력 requried: " + vsRequried);
                if (vsRequried == "Y") {
                    var vsJbpsNmVal = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_JBPS_NM");
                    if (ValueUtil.isNull(vsJbpsNmVal)) {
                        var label = util.Control.getProperty(app, "ipbEtcJdgdNm", "fieldLabel");
                        util.Msg.alert(app, "WRN-M013", label, function() {
                            app.lookup("ipbEtcJdgdNm").focus();
                        }, "알림");
                        return;
                    }
                }
            }
        }
    } else if (aplyTypeVal == "08") {
        // 기관삭제신청
        
        // 주기관 체크
        var vsMaistYn = util.DataMap.getValue(app, "dmSelectAplyInst", "MAIST_YN");
        if (vsMaistYn == "Y") {
            util.Msg.alert(app, "선택된 신청 기관은 주기관이므로 삭제신청을 할 수 없습니다.\n 기관변경신청만 가능 합니다.", null, null, "알림");
            return;
        }
    }
    
    console.log(app.lookup("dsUserAuthrtAply").getRowDataRanged());
    
    // 신청 데이터 저장 처리
    var psMsgId = '권한 신청 하시겠습니까?';
    util.Msg.confirm(app, psMsgId, null, doAtchFileSend, null, "알림");
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgUntTaskwkSeCdSelectionChange(e){
    var cbgUntTaskwkSeCd = e.control;
    
    // 임시 저장 데이터셋 초기화
    var vaTmpMenuAuthrt = [];
    
    if (!ValueUtil.isNull(cbgUntTaskwkSeCd.value)) {
        
        var vaUntTaskwdSeCd = cbgUntTaskwkSeCd.value.split(",");
        
        vaUntTaskwdSeCd.forEach(function(code) {
            console.log(code);
            
            // 그룹권한유형코드 조합으로 권한아이디 (AUTHRT_ID) 생성
            var vsGroupAuthrtSeCd = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "GROUP_AUTHRT_SE_CD");
            
            // 2023-03-21 : 신청유형이 기관관리자인 경우 총괄관리자 코드로 치환
            var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
            
            // 여성가족부 또는 중앙관리자 기관은 단위업무별 메뉴권한의 기관관리자 유형이 없기 때문에 총괄관리자 코드로 치환
            if (vsInstTypeDiv == "1") {
                vsGroupAuthrtSeCd = "110";
            } else if (vsInstTypeDiv == "2") {
                vsGroupAuthrtSeCd = "210";
            }
            
            // 권한아이디 구조: (그룹권한코드 + 단위업무구분코드 숫자 + '00')
            var vsAuthrtId = vsGroupAuthrtSeCd + code.replace("U", "") + "00"; 
            
            // 단위업무 메뉴권한 목록 추가
            vaTmpMenuAuthrt.push({
                "UNT_TASKWK_SE_CD" : code,
                "AUTHRT_ID" : vsAuthrtId,
            });
        });    
    }
    
    // JSON 데이터로 변환
    var jsonData = {
        "items" : vaTmpMenuAuthrt
    };
    var jsonString = JSON.stringify(jsonData);
    
    // JSON String 형태로 단위업무메뉴권한내용 설정
    util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "UNT_TASKWK_MENU_AUTHRT_CN", jsonString);
    
    var untTaskwkMenuAuthrtCn = util.DataSet.getValue(app, "dsUserAuthrtAply", 0, "UNT_TASKWK_MENU_AUTHRT_CN");
    console.log("onCbgUntTaskwkSeCdSelectionChange: " + untTaskwkMenuAuthrtCn);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRgnSidoSelectionChange(e){
    var cmbRgnSido = e.control;
    var cmbRgnSgg = app.lookup("cmbRgnSgg");
    
    var ctpvCd = cmbRgnSido.value;
    
    if (!ValueUtil.isNull(ctpvCd)) {
        // 지역 (시/군/구) 콤보박스 데이터 조회
        var untTaskwkSeCd = util.Control.getValue(app, "cmbUntTaskwk");
        doComboDataList("dsCmbSgg", "RGN_SGG", { 
            "UNT_TASKWK_SE_CD" : untTaskwkSeCd,
            "CTPV_CD" : ctpvCd,
        }, function(pbSuccess) {
            if (pbSuccess) {
                // 지역 (시/군/구) 단위가 없는 행정지역은 기관 선택할 수 있게 설정 (ex. 세종특별자치시)
                var bSggExist = check_rgnSggExist("dsCmbSgg");
                console.log("=== onCmbRgnSidoSelectionChange: bSggExist=" + bSggExist);
                if (bSggExist) {
                    // 지역 (시/군/구) 영역 활성화
                    util.Control.setEnable(app, true, "cmbRgnSgg");
                    
                    // 지역 (기관) 영역 비활성화    
                    util.Control.setEnable(app, false, "cmbRgnInst");
                } else {
                    // 지역 (시/군/구) 영역 비활성화
                    util.Control.setEnable(app, false, "cmbRgnSgg");
                    
                    // 지역 (기관) 영역 활성화
                    util.Control.setEnable(app, true, "cmbRgnInst");
                }
                
                // 지역 (시군구) 콤보박스 초기화
                cmbRgnSgg.clearSelection(false);
                cmbRgnSgg.selectItem(0, true);
            }
        });
        
        // 지역 (시/군/구) 콤보박스 활성화
        util.Control.setEnable(app, true, "cmbRgnSgg");    
    } else {
        // 지역 (시/군/구) 콤보박스 비활성화
        cmbRgnSgg.clearSelection(false);
        cmbRgnSgg.selectItem(0, true);
        
        util.Control.setEnable(app, false, "cmbRgnSgg");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRgnSggSelectionChange(e){
    var cmbRgnSgg = e.control;
    var cmbRgnInst = app.lookup("cmbRgnInst");
    
    // 지역 (시/군/구) 존재 여부 확인
    var bSggExist = check_rgnSggExist("dsCmbSgg");
    var ctpvSrchYn = "N";
    var bFindSidoInsts = false;
    if (bSggExist) {
        bFindSidoInsts = check_srchSidoInst("dsCmbSido");
    }
    console.log("bFindSidoInsts: ",  bFindSidoInsts);
    
    var untTaskwkSeCd = util.Control.getValue(app, "cmbUntTaskwk");
    var ctpvCd = util.Control.getValue(app, "cmbRgnSido");
    var sggCd = cmbRgnSgg.value;
    
    // 지역(시/도) 전체 선택시 처리
    if (ValueUtil.isNull(ctpvCd)) {
        console.log("=== onCmbRgnSggSelectionChange: 지역(시/도) 전체 선택");
        
        // 기관 선택 콤보박스 비활성화
        util.Control.setEnable(app, false, "cmbRgnInst");
        
        // 기관선택 ComboBox 초기화
        cmbRgnInst.clearSelection(false);
        cmbRgnInst.selectItem(0);
        return false;
    }
    
    ctpvSrchYn = (sggCd == "" && bFindSidoInsts) ? "Y" : "N";
    console.log("ctpvSrchYn: ", ctpvSrchYn);
    
    doComboDataList("dsCmbInst", "INST", { 
        "UNT_TASKWK_SE_CD" : untTaskwkSeCd,
        "CTPV_CD" : ctpvCd,
        "SGG_CD" : ValueUtil.isNull(sggCd) ? null : cmbRgnSgg.value,
        "CTPV_SRCH_YN" : ctpvSrchYn
    }, function(pbSuccess) {
        if (pbSuccess) {
            // 기관 선택 콤보박스 활성화 여부 설정
            util.Control.setEnable(app, true, "cmbRgnInst");
            
            // 기관선택 ComboBox 초기화
            cmbRgnInst.clearSelection(false);
            cmbRgnInst.selectItem(0);
        }
    });
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbRgnInstBeforeSelectionChange(e){
    console.log("=== onCmbRgnInstBeforeSelectionChange");
    var cmbRgnInst = e.control;
    
    // 신청 기관번호 중복체크
    mbDuplicateInstNo = false;
    
    var newInstNoVal = e.newSelection[0].value;
    console.log("newInstNoVal: " + newInstNoVal);
    
    app.lookup("dsAplyInstList").getRowDataRanged().forEach(function(row) {
        var currInstNoVal = String(row["INST_NO"]);
        if (newInstNoVal == currInstNoVal) {
            mbDuplicateInstNo = true;
            return;
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRgnInstSelectionChange(e){
    var cmbRgnInst = e.control;
    
    console.log("=== onCmbRgnInstSelectionChange: instNoVal=" + cmbRgnInst.value);
    console.log("=== onCmbRgnInstSelectionChange: mbDuplicateInstNo=" + mbDuplicateInstNo);
    if (mbDuplicateInstNo) {
        var message = "신청 기관 목록과 중복이 됩니다.";
        util.Msg.alert(app, message, null, function() {
            mbDuplicateInstNo = false;
            
            // 이전 값으로 롤백
            cmbRgnInst.selectItemByValue(e.oldSelection[0].value);
        }, "알림");
        return;
    }
    
    // 기관 부서 콤보박스 초기화
    var dsCmbInstDept = app.lookup("dsCmbInstDept");
    dsCmbInstDept.clear();
    
    // 기관 부서 조회
    var instNoVal = cmbRgnInst.value;
    if (ValueUtil.isNull(instNoVal)) {
        // 부서 및 직위 선택 값 초기화
        util.Control.reset(app, ["cmbInstDept", "ipbEtcDeptNm", "cmbJbgdSeCd", "ipbEtcJdgdNm"]);
        
        // 부서 및 직위 선택 Layout 미표시
        setDeptJbpsFormVisible("grpInstManage", false);
        
        // 권한 구분 콤보박스 초기화 및 비활성화
        util.Control.setEnable(app, false, ["cmbGroupAuthrt", "cmbDtlAuthrt"]);
        app.lookup("cmbGroupAuthrt").selectItem(0);
        
        // 강제 selection-change 실행
        util.Control.dispatchEvent(app, "cmbGroupAuthrt", "selection-change");
        
        return;
    }
    
    doComboDataList("dsCmbInstDept", "INST_DEPT", { 
        "INST_NO" : ValueUtil.fixNumber(instNoVal),
    }, function(pbSuccess) {
        if (pbSuccess) {
            // 기타 부서 추가
            dsCmbInstDept.addRowData({
                "INST_NO": ValueUtil.fixNumber(instNoVal),
                "DEPT_CD": "000",
                "DEPT_NM": "- 기타 (직접입력) -"
            });
            
            // 부서 선택 ComboBox 초기화
            app.lookup("cmbInstDept").selectItem(0);
            
            // 부서 선택 콤보박스 - 'selection-change' 실행
            util.Control.dispatchEvent(app, "cmbInstDept", "selection-change");
            
            // 부서 및 직위 선택 Layout 표시
            setDeptJbpsFormVisible("grpInstManage", true);
        }
    });
    
    // 권한구분 콤보박스 활성화 처리
    util.Control.setEnable(app, true, ["cmbGroupAuthrt", "cmbDtlAuthrt"]);
    
    // 그룹권한 필터링
    var vsInstNoVal = util.Control.getValue(app, "cmbRgnInst");
    var condition = "INST_NO == '" + vsInstNoVal + "'";
    
    /** @type cpr.data.IDataRow */
    var findRow = util.DataSet.findRow(app, "dsCmbInst", condition);
    if (findRow) {
        setFilterByGroupAuthrt("cmbGroupAuthrt", findRow.getRowData());
    }
    
    // 그룹 권한 초기화
    app.lookup("cmbGroupAuthrt").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbInstDeptSelectionChange(e){
    var cmbInstDept = e.control;
    
    console.log("=== onCmbInstDeptSelectionChange: deptCdVal=" + cmbInstDept.value);
    
    // 기타 미선택시 추가변경소속부서명 초기화
    if (cmbInstDept.value != "000") {
        util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_OGDP_DEPT_NM", "");
    } else {
        app.lookup("ipbEtcDeptNm").focus();
    }
    
    setEtcInputVisible("grp4", "cmbInstDept", "ipbEtcDeptNm");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbJbgdSeCdSelectionChange(e){
    var cmbJbgdSeCd = e.control;
    
    console.log("=== onCmbJbgdSeCdSelectionChange: JbgdSeCdVal=" + cmbJbgdSeCd.value);
    
    // 기타 미선택시 추가변경직위명 초기화
    if (cmbJbgdSeCd.value != "99") {
        util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "ADDTNG_CHG_JBPS_NM", "");
    } else {
        app.lookup("ipbEtcJdgdNm").focus();
    }
    
    setEtcInputVisible("grp13", "cmbJbgdSeCd", "ipbEtcJdgdNm");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGroupAuthrtSelectionChange(e){
    var cmbGroupAuthrt = e.control;
    
    // 권한유형 필터링
    var vsUntTaskwkSeCd = util.Control.getValue(app, "cmbUntTaskwk");
    setFilterByDtlAuthrt("cmbDtlAuthrt", vsUntTaskwkSeCd);
    
    // 권한유형 selection 초기화
    app.lookup("cmbDtlAuthrt").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDtlAuthrtSelectionChange(e){
    var cmbDtlAuthrt = e.control;
    
}

/*
 * "기관 권한 신청서 샘플 다운로드" 버튼(btnSampleDown)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSampleDownClick(e){
    var btnSampleDown = e.control;
    
    // 파일 다운로드 처리
    var a = document.createElement('a');
    a.href = window.location.href + '/upfile/doc/form/auth/aprv_auth_20230303.hwp';
    a.download = '권한신청양식(안).hwp';
    a.click();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;

    // 목록창 전환 처리
    selectMdiItem();
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgAddOptAuthrtSelectionChange(e){
    var cbgAddOptAuthrt = e.control;
    
    if (ValueUtil.isNull(cbgAddOptAuthrt.value)) {
        util.DataSet.setValue(app, "dsUserAuthrtAply", 0, "SYS_MNGR_YN", "N");
    }
}
