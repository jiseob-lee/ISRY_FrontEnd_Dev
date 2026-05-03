/************************************************
 * @파일명 : RightsRgnManage.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 11. 13. 오전 10:17:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var RowState = cpr.data.tabledata.RowState;

var mbDevMode = false;  // 개발모드 여부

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
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			
			// 표시할 데이터 가공처리
			var dsAuthDtlList = app.lookup("dsAuthDtlList");
			dsAuthDtlList.getRowDataRanged().forEach(function(row, idx){
			    // 단위업무구분명 설정
			    var condition = "CMMNS_CD_VALUE == '" + row["UNT_TASKWK_SE_CD"] + "'";
                var untTaskwkSeNm = util.DataSet.getFindRowValue(app, "dsUnitSystem", condition, "CMMNS_CD_VALUE_NM");
                util.DataSet.setValue(app, "dsAuthDtlList", idx, "UNT_TASKWK_SE_NM", untTaskwkSeNm);
                
                // 권한유형구분명 설정
                condition = "CMMNS_CD_VALUE == '" + row["AUTHRT_TYPE_SE_CD"] + "'";
                var authrtTypeSeNm = util.DataSet.getFindRowValue(app, "dsAuthrtType", condition, "CMMNS_CD_VALUE_NM");
                util.DataSet.setValue(app, "dsAuthDtlList", idx, "AUTHRT_TYPE_SE_NM", authrtTypeSeNm);
                
                // 권한상세명 설정
                var dtlNm = makeAuthDtlText(row);
                util.DataSet.setValue(app, "dsAuthDtlList", idx, "DTL_NM", dtlNm);
                
			});
			
			var vcGrpDtlLayout = app.lookup("grpDtl").getLayout();
            vcGrpDtlLayout.setRowVisible(2, false);
            
			app.lookup("grpData").redraw();
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			//doList("save");
			
			// 그리드: INSERTED 상태를 UNCHANGED 로 변환
			var dsAuthList = app.lookup("dsAuthList");
            dsAuthList.setRowStateAll(RowState.UNCHANGED);
            dsAuthList.commit();
			
			var subSave = app.lookup("subSave");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subSave.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "권한이 등록되었습니다.";
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                // 화면 재갱신 처리
                if (resultYn == "Y") {
                    resetForm();    
                }
            });
		}
	});
}

/**
 * 사용자 체크
 * 
 * @param {String} psUserId 사용자아이디
 */
function doUserCheck(psUserId) {
    
    // 사용자아이디 Validation 체크
    if (ValueUtil.isNull(psUserId)) {
        var label = util.Control.getProperty(app, "ipbUserId", "fieldLabel");
        //util.Msg.alert(app, "WRN-M013", label, null, "알림");
        util.Msg.alert(app, label + "를(을) 입력해주세요!", null, null, "알림");
        return false;
    }
    
    // 사용자 목록 중복체크
    var findRow = util.DataSet.findRow(app, "dsUserList", "USER_ID == '" + psUserId + "'");
    if (findRow != null) {
        console.log("중복된 사용자 존재!");
        util.Msg.alert(app, "이미 사용자 목록에 추가되어 있습니다!", null, null, "알림");
        return false;   
    }
    
    // 요청 Parameter 설정
    util.DataMap.setValue(app, "dmSearch", "USER_ID", psUserId);  
    
    // 사용자 상세 조회 서브미션 호출
    util.Submit.send(app, "subUserDetail", function(pbSuccess){
        if(pbSuccess){
            // 요청 Parameter 초기화
            util.DataMap.reset(app, "dmSearch");
            
            var dmUserDetail = app.lookup("dmUserDetail");
            var _userIdVal = dmUserDetail.getValue("USER_ID");
            var _userFlnmVal = dmUserDetail.getValue("USER_FLNM");
            
            if (dmUserDetail == null || ValueUtil.isNull(_userIdVal)) {
                util.Msg.alert(app, "WRN-M013", "아이디", null, "아이디 확인");
            } else {
                var dsUserList = app.lookup("dsUserList");
                var grp = app.lookup("grpUserArea");
                //var ctrlIdx = grp.getChildrenCount() || 0;
                var rowIdx = dsUserList.getRowCount() || 0;
                console.log("추가할 Row Index: " + rowIdx);
                console.log("추가할 사용자아이디: " + _userIdVal);
                
                // 사용자 목록 커스텀 Control
                (function(container){
                    var group_6 = new cpr.controls.Container("grpUserItem_" + rowIdx);
                    group_6.style.css({
                        "border-right-style" : "solid",
                        "cursor" : "pointer",
                        "border-top-width" : "1px",
                        "border-bottom-color" : "#0080ff",
                        "border-right-width" : "1px",
                        "border-left-color" : "#0080ff",
                        "border-right-color" : "#0080ff",
                        "border-left-width" : "1px",
                        "border-top-style" : "solid",
                        "border-radius" : "4px",
                        "border-left-style" : "solid",
                        "border-bottom-width" : "1px",
                        "border-top-color" : "#0080ff",
                        "border-bottom-style" : "solid"
                    });
                    var formLayout_5 = new cpr.controls.layouts.FormLayout();
                    formLayout_5.scrollable = false;
                    formLayout_5.topMargin = "0px";
                    formLayout_5.rightMargin = "0px";
                    formLayout_5.bottomMargin = "0px";
                    formLayout_5.leftMargin = "0px";
                    formLayout_5.horizontalSpacing = "0px";
                    formLayout_5.verticalSpacing = "0px";
                    formLayout_5.setColumns(["50px", "20px"]);
                    formLayout_5.setColumnAutoSizing(0, true);
                    formLayout_5.setRows(["1fr"]);
                    group_6.setLayout(formLayout_5);
                    (function(container){
                        var output_2 = new cpr.controls.Output("opt1_" + rowIdx);
                        
                        // 표시할 내용 설정
                        output_2.value = _userIdVal + "(" + _userFlnmVal + ")";
                        output_2.style.css({
                            "color" : "#0080ff",
                            "padding-left" : "5px",
                            "text-align" : "center",
                            "padding-right" : "2px"
                        });
                        if (typeof onOptUserNmClick == "function") {
                            //output_2.userData("row-idx", ctrlIdx);
                            output_2.userData("userId", _userIdVal);
                            output_2.addEventListener("click", onOptUserNmClick);
                        }
                        container.addChild(output_2, {
                          "colIndex": 0,
                          "rowIndex": 0
                        });
                        var output_3 = new cpr.controls.Output("opt5_" + rowIdx);
                        output_3.value = "X";
                        output_3.style.css({
                          "color" : "#0080ff",
                          "text-align" : "center"
                        });
                        if(typeof onDeleteUserAreaClick == "function") {
                          output_3.addEventListener("click", onDeleteUserAreaClick);
                        }
                        container.addChild(output_3, {
                          "colIndex": 1,
                          "rowIndex": 0
                        });
                    })(group_6);
                    container.addChild(group_6, {
                        "autoSize": "width",
                        "width": "100px",
                        "height": "25px"
                    });
                })(grp);
    
                // 사용자아이디 입력영역 초기화
                util.Control.reset(app, "ipbUserId");
                
                // 사용자 영역 및 콤보박스 영역 표시
                var vcGrpUserArea = app.lookup("grpUserArea");
                if (!vcGrpUserArea.visible) {
                    util.Control.setVisible(app, true, "grpUserArea");
                }
                
                var vcGrpLayout = app.lookup("grpData").getLayout();
                if (!vcGrpLayout.isRowVisible(1)) {
                    vcGrpLayout.setRowVisible(1, true);    
                }
                
                // 콤보박스 selection 초기화
                var cmb2 = app.lookup("cmbUnitSystem");
                console.log('=== 단위업무 ComboBox selection value: ', cmb2.value);
                if (ValueUtil.isNull(cmb2.value)) {
                    cmb2.selectItem(0);
                }
                
                var cmb9 = app.lookup("cmbAuthType");
                console.log('=== 권한유형 ComboBox selection value: ', cmb9.value);
                    
                var cmbRgnSido = app.lookup("cmbRgnSido");
                console.log('=== 지역(시/도) ComboBox selection value: ', cmbRgnSido.value);
                
                var cmbRgnSgg = app.lookup("cmbRgnSgg");
                console.log('=== 지역(시/군/구) ComboBox selection value: ', cmbRgnSgg.value);
                
                util.Control.setEnable(app, false, "cmbRgnSgg");
                
                var cmbRgnInst = app.lookup("cmbRgnInst");
                console.log('=== 지역(센터) ComboBox selection value: ', cmbRgnInst.value);
                
                util.Control.setEnable(app, false, "cmbRgnInst");
                
                // 사용자목록 ds 추가
                dsUserList.addRowData({
                    "USER_ID" : _userIdVal,
                    "USER_FLNM" : _userFlnmVal,
                })
                //console.log(dsUserList.getRowDataRanged());
                
                util.DataMap.reset(app, "dmSelectUserInfo");
            }
        }
    });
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
 * Form 데이터 초기화
 */
function resetForm() {
    // 사용자목록 DS 조회
    var dsUserList = app.lookup("dsUserList");
    
    // 사용자 영역 grp 초기화
    var grpUserArea = app.lookup("grpUserArea");
    var grpChildren = grpUserArea.getChildren();
    if (grpChildren) {
        grpChildren.forEach(function(ctrl, idx){
            console.log("resetForm: idx = " + idx);
        	console.log("resetForm: grpId = " + ctrl.id);
        	/** @type cpr.controls.Container */
        	var grpUserItemNode = app.lookup(ctrl.id);
        	
        	var children = grpUserItemNode.getChildren();
        	children.forEach(function(ctrl, idx){
        		console.log("resetForm: grpItem grpId = " + ctrl.id);
        		var currOpt = app.lookup(ctrl.id);
        		currOpt.removeEventListener("click", true);
        	});
        	grpUserArea.removeChild(ctrl, true);
        });
    }
    
    // 사용자목록 초기화
    dsUserList.clearData();
    console.log(dsUserList.getRowDataRanged());
    var rowCnt = util.DataSet.getRowCount(app, "dsUserList");   
    
    // 사용자 영역 및 콤보박스 영역 숨기기
    util.Control.setVisible(app, false, "grpUserArea");
    var vcGrpLayout = app.lookup("grpData").getLayout();
    if (vcGrpLayout.isRowVisible(1)) {
        vcGrpLayout.setRowVisible(1, false);    
    }
    
    // 사용자 권한 상세 영역 초기화
    var vcGrpDtlLayout = app.lookup("grpDtl").getLayout();
    vcGrpDtlLayout.setRowVisible(2, true);
    
    // 사용자정보 초기화
    util.DataSet.clear(app, "dsUserInfo");
    
    // 컨트롤러 초기화
    util.Control.reset(app, [
        "grpData", "grdList", "grdList2", "grpUserArea", "grpCombo",
        "cmbUnitSystem", "cmbAuthType", 
        "cmbRgnSido", "cmbRgnSido", "cmbRgnSgg", "cmbRgnInst" 
    ]);
    
    // FormGrp 재갱신
    util.Control.redraw(app, "grpData");
}

/**
 * 지역 (시/군/구) 존재여부 확인
 */
function check_rgnSggExist() {
    var result = true;
    var dsSgg = app.lookup("dsSgg");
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
 */
function check_srchSidoInst() {
    var result = false;
    
    var dsSido = app.lookup("dsSido");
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
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    var appId = "app/sys/RightsRgnManageDetail";
    
    var voDmSearch = app.lookup("dmSearch");
    
    //팝업 호출 파라메터
    var initValue = { 
        "userId" : voDmSearch.getValue("USER_ID")
    };
    
    util.Dialog.open(app, appId, "사용자 권한 상세 정보" , 940, 490, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

/**
 * 권한상세 문구 생성
 * 
 * @param {cpr.data.Row} poRow  선택된 로우
 */
function makeAuthDtlText(poRow) {
    // 변수 초기화
    var dtlText = "";
    var condition = "";
    
    // 시도 선택 여부
    var bSelectSido = true;
    // 시군구 선택 여부
    var bSelectSgg = true;
    // 기관 선택 여부
    var bSelectInst = true;
    
    var untTaskwkSeCd = poRow["UNT_TASKWK_SE_CD"];
    console.log("=== 단위업무구분코드:", untTaskwkSeCd);
    var ctpvCd = ValueUtil.fixNull(poRow["CTPV_CD"]);
    console.log("=== 시도코드:", ctpvCd);
    var sggCd = ValueUtil.fixNull(poRow["SGG_CD"]);
    console.log("=== 시군구코드:", sggCd);
    var instNo = ValueUtil.fixNumber(poRow["INST_NO"]);
    console.log("=== 기관번호:", instNo);
    
    // 전체기관일때 처리
    if (instNo == 0) {
        bSelectInst = false;
        
        // 시도가 전체 (A) 인경우 전체로 표시 
        if (ctpvCd == "A") {
            bSelectSido = false;
            bSelectSgg = false;
        } else {
            // 시도가 선택되어 있고 시군구가 전체 (A) 인경우 전체로 표시 
            if (sggCd == "A") {
                bSelectSgg = false;
            }
        }
    } else {
        // 기관번호 존재한 경우 (시도수행기관) 
        if (ctpvCd != "A" && sggCd == "A") {
            bSelectSgg = false;
        }
    }
    
    var ctpvNm = "전체";
    var sggNm = "전체";
    // 1) 시도명 검색
    if (bSelectSido) {
        condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                    + "' && CTPV_CD == '" + ctpvCd
                    + "'";
        ctpvNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "CTPV_NM");
        
        // 2) 시군구명 검색
        if (bSelectSgg) {
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                    + "' && CTPV_CD == '" + ctpvCd
                    + "' && SGG_CD == '" + sggCd    
                    + "'";
            sggNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "SGG_NM");
        }
    }
    
    // 3) 기관명 검색
    var instNm = "전체";
    if (bSelectInst) {
        if (bSelectSgg) {
            // 시군구수행기관인 경우
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                + "' && CTPV_CD == '" + ctpvCd
                + "' && SGG_CD == '" + sggCd
                + "' && INST_NO == '" + instNo
                + "'";    
        } else {
            // 시도수행기관인 경우
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                + "' && CTPV_CD == '" + ctpvCd
                + "' && INST_NO == '" + instNo
                + "'"; 
        }
        
        instNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "INST_NM");
    }
    
    // 권한상세 문구 설정
    if (ctpvNm == "전체") {
        // 시도 전체선택시
        dtlText = ctpvNm;
    } else {
        // 시군구수행기관인 경우
        if (bSelectSgg) {
            dtlText = ctpvNm + " > " + sggNm + " > " + instNm;
        } else {
            // 시도수행기관인 경우
            dtlText = ctpvNm + " > " + instNm;
        }
        
    }
    
    return dtlText;
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    // 접속 서버 정보 조회후 개발모드 선택
    var profile = util.Auth.getUserInfo(app, "PROFILE");
    mbDevMode = (profile == "local" || profile == "dev2") ? true : false;
    console.log("=== onBodyLoad: mbDevMode=" + mbDevMode);
    
    // 콤보박스 영역 숨기기
    var vcGrpLayout = app.lookup("grpData").getLayout();
    vcGrpLayout.setRowVisible(1, false);
    
    // 사용자 권한 상세 영역 숨기기
    vcGrpLayout.setColumnVisible(1, false);

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnLoad", function(pbSuccess){
		if(pbSuccess){
            if (mbDevMode) {
                /** @type cpr.data.DataMap */
                var userInfo = util.Auth.getUserInfo(app);
                console.log("=== 사용자 정보:", userInfo.getDatas());
                
                /** @type cpr.data.DataMap */
                var selectSysCd = util.Auth.getSelectSysCd(app);        // 현재 선택된 시스템코드
                console.log("=== 현재 선택된 시스템코드:", selectSysCd);
                
                var groupAuthrtCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
                console.log("=== 부여된 그룹권한구분코드: " + groupAuthrtCd);
            
                // 초기데이터 OnLoad - 테스트용 단위업무별 권한 정보
                // :: 단위업무구분코드가 U14 (업무공통), U15 (시스템관리) 인 경우 테스트용 단위업무 (지자체청소년안전망) 로 설정
                var _untTaskwkSeCd = userInfo.getValue("UNT_TASKWK_SE_CD");
                if (_untTaskwkSeCd == "U14" || _untTaskwkSeCd == "U15") {
                    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", "U01");
                } else {
                    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", _untTaskwkSeCd);
                }
                util.DataMap.setValue(app, "dmSearch", "AUTHRT_TYPE_SE_CD", "01");    // 지역별 권한
                
                // 권한상세표시여부 (우측 그리드 화면)
                var psAuthDtlViewYn = vcGrpLayout.isColumnVisible(1) ? "Y" : "N";
                util.DataMap.setValue(app, "dmSearch", "AUTH_DTL_VIEW_YN", psAuthDtlViewYn);
                
                util.Submit.send(app, "subOnLoad2", function(pbSuccess){
                    if(pbSuccess) {
                        util.DataMap.reset(app, "dmSearch");
                        app.lookup("grpData").redraw();
                    }
                });
            } else {
                app.lookup("grpData").redraw();
            }
		}
	});
}

/*
 * "선택" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e){
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/14_address/AddressSingle", "주소록 단일 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            if (returnValue != null) {
                var userId = returnValue.getValue("USER_ID");
                if (userId != null && userId != "") {
                    app.lookup("ipbUserId").value = userId;
                    util.DataMap.setValue(app, "dmSelectUserInfo", "USER_ID", userId);
                }
                
                var userFlnm = returnValue.getValue("FLNM_ENCPT");
                if (!ValueUtil.isNull(userFlnm)) {
                    util.DataMap.setValue(app, "dmSelectUserInfo", "USER_FLNM", userFlnm);
                }
            }
        }
    }, {"orgCode" : ""});
    
}

/*
 * "추가" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var dsUserList = app.lookup("dsUserList");
    
    var userId = util.DataMap.getValue(app, "dmSelectUserInfo", "USER_ID") || app.lookup("ipbUserId").value;
    var userFlnm = util.DataMap.getValue(app, "dmSelectUserInfo", "USER_FLNM") || "";
//    if(ValueUtil.isNull(userId)) {
//        util.Msg.alert(app, "사용자 아이디를 입력해주세요!", null, null, "알림");
//        return true;   
//    }
    
    // 사용자 체크 처리 및 UI 설정
    doUserCheck(userId);
}

/*
 * "사용자성명" 아웃풋(optUserNM)에서 click 이벤트 발생 시 호출.
 * Output의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onOptUserNmClick(e){
    /** @type cpr.controls.Control */
    var optUserNm = e.control;
    
    // 선택된 사용자아이디 조회
//    var vnRowIdx = optUserNm.userData("row-idx");
//    var userId = util.DataSet.getValue(app, "dsUserList", vnRowIdx, "USER_ID");
    var condition = "USER_ID == '" + optUserNm.userData("userId") + "'";
    var userId = util.DataSet.getFindRowValue(app, "dsUserList", condition, "USER_ID");
    
    if (ValueUtil.isNull(userId)) {
        util.Msg.alert(app, "WRN-M013", "사용자아이디", null);
        return;
    }

    // 검색조건 설정
    util.DataMap.setValue(app, "dmSearch", "USER_ID", userId);
    
    var vcGrpLayout = app.lookup("grpData").getLayout();
    if (vcGrpLayout.isColumnVisible(1)) {
        util.DataMap.setValue(app, "dmSearch", "DS_NAME", "dsAuthDtlList");
        doList();    
    } else {
        openDetailPopup();    
    }
    
}

/*
 * "X" 아웃풋(opt5)에서 click 이벤트 발생 시 호출.
 * Output의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDeleteUserAreaClick(e){
    var opt = e.control;
    console.log("onDeleteUserAreaClick");
    
    var vcGrpLayout = app.lookup("grpData").getLayout();
    var grp  = app.lookup("grpUserArea");
    var _id1 = opt.getParent().id;
    
    var arr = grp.getChildren();
    for(var i=0; i<arr.length ; i++){
        var each = arr[i];
        if(_id1 == each.id){
            var _idVal = _id1.split("_");
            var opt1 = app.lookup('opt1_'+_idVal[1]);
            var opt5 = app.lookup('opt5_'+_idVal[1]);

            opt1.removeEventListener(opt1, true);
            opt5.removeEventListener(opt5, true);
            grp.removeChild(each, true);
            
            // 사용자목록 Row 삭제
            var dsUserList = app.lookup("dsUserList");
            dsUserList.deleteRow(i);
            dsUserList.commit();
            
            var rowCnt = util.DataSet.getRowCount(app, "dsUserList");
            if (rowCnt <= 0) {
                // 사용자 영역 및 콤보박스 영역 숨기기
                util.Control.setVisible(app, false, "grpUserArea");
                vcGrpLayout.setRowVisible(1, false);
                
                // ComboBox Selection 초기화
                util.Control.reset(app, [
                    "cmbUnitSystem", "cmbAuthType", 
                    "cmbRgnSido", "cmbRgnSido", "cmbRgnSgg", "cmbRgnInst" 
                ]);
            }
            
            if (vcGrpLayout.isColumnVisible(1)) {
                // 사용자권한 상세 영역 초기화
                var vcGrpDtlLayout = app.lookup("grpDtl").getLayout();
                vcGrpDtlLayout.setRowVisible(2, true);
                
                // 사용자정보 초기화
                util.DataSet.clear(app, "dsUserInfo");
                
                // 사용자 권한 상세 목록 초기화                
                util.Control.reset(app, "grdList2");
            }
        }
    }
}

/**
 * 지역 (시/도) - selection-change event
 */
function onSidoSelect(e) {
    console.log("=== onSidoSelect");
    var cmbRgnSido = e.control;
    
    var ctpvCd = cmbRgnSido.value;
    var cmbRgnSgg = app.lookup("cmbRgnSgg");
    var cmbRgnInst = app.lookup("cmbRgnInst");
    
    console.log("=== onSidoSelect: ctpvCd=" + ctpvCd);
    
    // 지역(시/도) 전체 선택시 처리
    if (ValueUtil.isNull(ctpvCd) || ctpvCd == 'A') {
        // 지역 (시/군/구) 영역 비활성화
        util.Control.setEnable(app, false, "cmbRgnSgg");
        
        // 지역 (시/군/구) 콤보박스 초기화
        cmbRgnSgg.clearSelection(false);
        cmbRgnSgg.selectItem(0);
        
        return false;
    }
    
    // 지역 (시/군/구) 콤보박스 데이터 조회
    var untTaskwkSeCd = util.Control.getValue(app, "cmbUnitSystem");
    doComboDataList("dsSgg", "RGN_SGG", { 
        "UNT_TASKWK_SE_CD" : untTaskwkSeCd,
        "CTPV_CD" : ctpvCd,
    }, function(pbSuccess) {
        if (pbSuccess) {
            // 지역 (시/군/구) 단위가 없는 행정지역은 기관 선택할 수 있게 설정 (ex. 세종특별자치시)
            var bSggExist = check_rgnSggExist();
            console.log("=== onSidoSelect: bSggExist=" + bSggExist);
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
}

/**
 * 지역 (시/군/구) - selection-change event
 */
function onSiGunguSelect(e) {
    console.log("=== onSiGunguSelect");
    var cmbRgnSgg = e.control;
    
    var cmbRgnInst = app.lookup("cmbRgnInst");
    
    // 지역 (시/군/구) 존재 여부 확인
    var bSggExist = check_rgnSggExist();
    var ctpvSrchYn = "N";
    var bFindSidoInsts = false;
    if (bSggExist) {
        bFindSidoInsts = check_srchSidoInst();
    }
    console.log("bFindSidoInsts: ",  bFindSidoInsts);

    // 지역 (기관) 콤보박스 데이터 조회
    var untTaskwkSeCd = util.Control.getValue(app, "cmbUnitSystem");
    var ctpvCd = util.Control.getValue(app, "cmbRgnSido");
    var sggCd = cmbRgnSgg.value;
    
    console.log("sggCd: ", sggCd);
    
    // 지역(시/도) 전체 선택시 처리
    if (ValueUtil.isNull(ctpvCd) || ctpvCd == 'A') {
        console.log("=== onSiGunguSelect: 지역(시/도) 전체 선택");
        
        // 기관 선택 콤보박스 비활성화
        util.Control.setEnable(app, false, "cmbRgnInst");
        
        // 기관선택 ComboBox 초기화
        cmbRgnInst.clearSelection(false);
        cmbRgnInst.selectItem(0);
        return false;
    }
    
    // 지역(시/군/구) 전체 선택시 처리
    if (bSggExist) {
        if (ValueUtil.isNull(sggCd) || sggCd == 'A') {
            console.log("=== onSiGunguSelect: 지역(시/군/구) 전체 선택");
            
            // 기관 선택 콤보박스 비활성화
            util.Control.setEnable(app, false, "cmbRgnInst");
            
            if (!bFindSidoInsts) return false;
        }
    }
    
    ctpvSrchYn = (sggCd == "A" && bFindSidoInsts) ? "Y" : "N";
    console.log("ctpvSrchYn: ", ctpvSrchYn);
    
    doComboDataList("dsOrganization", "INST", { 
        "UNT_TASKWK_SE_CD" : untTaskwkSeCd,
        "CTPV_CD" : ctpvCd,
        "SGG_CD" : (sggCd == "A") ? null : sggCd,
        "CTPV_SRCH_YN" : ctpvSrchYn
    }, function(pbSuccess) {
        if (pbSuccess) {
            // 기관정보 총 건수 조회
//            var rowCount = util.DataSet.getRowCount(app, "dsOrganization");
            
            // 기관 선택 콤보박스 활성화 여부 설정
            util.Control.setEnable(app, true, "cmbRgnInst");
            
            // 기관선택 ComboBox 초기화
            cmbRgnInst.clearSelection(false);
            cmbRgnInst.selectItem(0);
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAuthTypeSelectionChange(e){
    console.log("=== onCmbAuthTypeSelectionChange");
    var cmb = e.control;
    
//    var vcGrpLayout = app.lookup("grpData").getLayout();
    var vcGrpCmbLayout = app.lookup("grpCombo").getLayout();
    
    // 지역별 권한일 때 처리
    if (cmb.value == '01') {
        // 지역 (시/도) 콤보박스 데이터 조회
        var untTaskwkSeCd = util.Control.getValue(app, "cmbUnitSystem");
        doComboDataList("dsSido", "RGN_SIDO", { 
            "UNT_TASKWK_SE_CD" : untTaskwkSeCd
        }, function(pbSuccess) {
            if (pbSuccess) {
                // 지역 (시/도) 콤보박스 초기화
                var cmbRgnSido = app.lookup("cmbRgnSido");
                cmbRgnSido.clearSelection(false);
                cmbRgnSido.selectItem(0);
            }
        });
        
        // 지역 선택 콤보박스 표시
        vcGrpCmbLayout.setRowVisible(2, true);
    } else {    // 기타 권한일 때 처리
        // 지역 선택 콤보박스 숨김
        vcGrpCmbLayout.setRowVisible(2, false);
    }
}

/*
 * "적용추가" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    console.log("==== onBtn5Click");
    
    var cmb1 = app.lookup("cmbRgnSido");
    var cmb4 = app.lookup("cmbRgnSgg");
    var cmb5 = app.lookup("cmbRgnInst");
    var cmb2 = app.lookup("cmbUnitSystem");
    var cmb9 = app.lookup("cmbAuthType");
    
    var dsAuthList = app.lookup("dsAuthList");
    console.log(dsAuthList.getRowDataRanged());
    
    // Validation 체크
    var notSelInst = cmb1.value != 'A' && cmb4.value != 'A' && ValueUtil.isNull(cmb5.value);
    
    if (notSelInst) {
        util.Msg.alert(app, "선택된 기관이 없습니다.", null, null, "알림");
        return;
    }
    
    var dtlNm = "";
    
    var condition = "";
    var hasRow = null;
    
    console.log(cmb1.value);
    
    // 지역 (시/군/구) 단위가 없는 행정지역에 대한 처리 (ex. 세종특별자치시)
    var bSggExist = check_rgnSggExist();
    var bChkSidoInsts = false;
    if (bSggExist) {
        bChkSidoInsts = check_srchSidoInst();
    }

    // 시도명 설정
    var ctpvNm = "";
    if (cmb1.value == "A") {
        ctpvNm = "전체";
    } else {
        ctpvNm = cmb1.text;
    }
    
    // 시군구명 설정
    var sggNm = "";
    if (cmb4.value == "A") {
        sggNm = "전체";
    } else {
        sggNm = cmb4.text;
    }
    
    // 기관명 설정
    var instNm = cmb5.text;
    if (cmb5.value == "0") {
        instNm = "전체";
    } else {
        instNm = cmb5.text;
    }
    
    // 지역 (시/도) 전체 선택시
    if(cmb1.value == 'A') {
        console.log("===== All Select 1");
        dtlNm = ctpvNm;
        console.log('A|' + ctpvNm + "|" + sggNm + "|" + instNm);
        condition = "UNT_TASKWK_SE_CD == '" + cmb2.value
                                +"' && AUTHRT_TYPE_SE_CD == '" + cmb9.value 
                                +"' && CTPV_CD == '" + cmb1.value
                                +"'";                             
    } else if(bSggExist && cmb4.value == 'A') {
        console.log("===== All Select 2");
        
        // 시/도 수행기관인 경우
        if (bChkSidoInsts) {
            dtlNm = ctpvNm + " > " + instNm;
            console.log('AA|' + ctpvNm + "|" + instNm);
            condition = "UNT_TASKWK_SE_CD == '" + cmb2.value
                                     +"' && AUTHRT_TYPE_SE_CD == '" + cmb9.value 
                                     +"' && CTPV_CD == '" + cmb1.value
                                     +"' && SGG_CD == '" + cmb4.value
                                     +"' && INST_NO == '" + cmb5.value
                                     +"'";
        } else {
            dtlNm = ctpvNm + " > " + sggNm;
            console.log('AA|' + ctpvNm + "|" + sggNm + "|" + instNm);
            condition = "UNT_TASKWK_SE_CD == '" + cmb2.value
                                     +"' && AUTHRT_TYPE_SE_CD == '" + cmb9.value 
                                     +"' && CTPV_CD == '" + cmb1.value
                                     +"' && SGG_CD == '" + cmb4.value
                                     +"'";
        }
    } else {
        if (bSggExist) {
            dtlNm = ctpvNm + " > " + sggNm + " > " + instNm;    
            console.log('AAA|' + ctpvNm + "|" + sggNm + "|" + instNm);
        } else {
            // 지역 (시/군/구) 단위가 없는 행정지역 대응
            dtlNm = ctpvNm + " > "+ instNm;
            console.log('AAA|' + ctpvNm + "|" + instNm);
        }
        condition = "UNT_TASKWK_SE_CD == '" + cmb2.value
                                     +"' && AUTHRT_TYPE_SE_CD == '" + cmb9.value 
                                     +"' && CTPV_CD == '" + cmb1.value
                                     +"' && SGG_CD == '" + cmb4.value
                                     +"' && INST_NO == '" + cmb5.value
                                     +"'"
    }
    
    hasRow = dsAuthList.findAllRow(condition);
    console.log(hasRow);
    if(hasRow != null) {
        if(hasRow.length > 0) {
            alert("이미 값이 존재함")
            return;
        }
    }
    
    // 해당 단위업무의 지역별 기관이 존재하지 않으면 Alert 표시
//    var orgRowCnt = util.DataSet.getRowCount(app, "dsOrganization");
//    if (orgRowCnt == 0) {
//        util.Msg.alert(app, "해당 지역의 기관이 없습니다.", null, null, "알림");
//        return;
//    }
    
    var newRowData = {"UNT_TASKWK_SE_CD": cmb2.value
                    , "UNT_TASKWK_SE_NM": cmb2.text
                    , "AUTHRT_TYPE_SE_CD": cmb9.value
                    , "AUTHRT_TYPE_SE_NM": cmb9.text
                    , "CTPV_CD": cmb1.value
                    , "CTPV_NM": cmb1.text
                    , "SGG_CD": cmb4.value
                    , "SGG_NM": cmb4.text
                    , "INST_NO": cmb5.value
                    , "INST_NM": cmb5.text
                    , "DTL_NM": dtlNm
                    };
    dsAuthList.pushRowData(newRowData);
    dsAuthList.commit();
    
    // 그리드 RowCount 갱신
    var comGridTitle = app.lookup("comGridTitle1");
    comGridTitle.rowCount = dsAuthList.getRowCount();
}

/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var rowIdx = app.lookup("grdList").getSelectedRowIndex();
    console.log(rowIdx);
    var dsAuthList = app.lookup("dsAuthList");
    dsAuthList.realDeleteRow(rowIdx);
    
    // 그리드 RowCount 갱신
    var comGridTitle = app.lookup("comGridTitle1");
    comGridTitle.rowCount = dsAuthList.getRowCount();
}

/*
 * "권한등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // Validation 체크
    var rowCnt = util.DataSet.getRowCount(app, "dsUserList");
    if (rowCnt == 0) {
        var label = util.Control.getProperty(app, "grpUserArea", "fieldLabel");
        util.Msg.alert(app, "WRN-M013", label, null, "알림");
        return;
    }
    
    rowCnt = util.DataSet.getRowCount(app, "dsAuthList");
    if (rowCnt == 0) {
        var label = util.Control.getProperty(app, "grdList", "fieldLabel");
        util.Msg.alert(app, "WRN-M013", label, null, "알림");
        return;
    }
    
    var dsAuthList = app.lookup("dsAuthList");
    
    // 그리드: UNCHANGED 상태를 INSERTED 로 변환
    for (var idx = 0; idx < rowCnt; idx++) {
        dsAuthList.setRowState(idx, RowState.INSERTED);
    }
    console.log(dsAuthList.getRowDataRanged());
    
    var dsUserList = app.lookup("dsUserList");
    var insCnt = dsUserList.getRowStatedCount(RowState.INSERTED);
    console.log(insCnt);
    console.log(dsUserList.getRowDataRanged());
    
    doSave();
}

/*
 * "권한취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // Validation 체크
    var rowCnt = util.DataSet.getRowCount(app, "dsUserList");
    if (rowCnt == 0) {
        var label = util.Control.getProperty(app, "grpUserArea", "fieldLabel");
        util.Msg.alert(app, "WRN-M013", label, null, "알림");
        return;
    }
}

/*
 * "단위업무" 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbUntSysSelectionChange(e){
    var cmbUntSys = e.control;
    var cmbAuthType = app.lookup("cmbAuthType");

    // 권한유형 콤보박스 초기화
    cmbAuthType.clearSelection(false);
    cmbAuthType.selectItem(0);
}

/*
 * "지역 (기관)" 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRgnInstSelectionChange(e){
    var cmbRgnInst = e.control;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchClick(e){
    var btnSearch = e.control;
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    // 사용자 체크 처리 및 UI 설정
    var userIdVal = util.Control.getValue(app, "ipbUserId");
    doUserCheck(userIdVal);
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    // 사용자 아이디 입력 초기화
    util.Control.reset(app, "ipbUserId");
}
