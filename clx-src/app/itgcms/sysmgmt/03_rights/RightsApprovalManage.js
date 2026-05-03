/************************************************
 * @파일명 : RightsApprovalManage.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 2. 19. 오후 6:11:29
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var mbIsAdmin = false;      // 승인관리자 여부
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
			
			// 신청유형에 따른 그리드의 추가/변경 기관명 칼럼 표시여부 설정 
			var vsAplyTypeSeCd = util.DataMap.getValue(app, "dmSearch", "APLY_TYPE_SE_CD");
			if (ValueUtil.isNull(vsAplyTypeSeCd)) {
			    // 신청유형이 전체인 경우 추가/변경 기관명 칼럼 표시
			    util.Grid.showColumn(app, "grdList", "ADDTNG_CHG_INST_NM");
			} else {
			    if (vsAplyTypeSeCd != "06" && vsAplyTypeSeCd != "07") {  
                    util.Grid.hideColumn(app, "grdList", "ADDTNG_CHG_INST_NM");
                } else { // 기관변경신청, 기관추가신청
                    util.Grid.showColumn(app, "grdList", "ADDTNG_CHG_INST_NM");
                }
			}
			
			// 화면 재갱신 처리
            app.lookup("grpData").redraw();
		}
	});
}

/**
 * 상세 팝업 호출
 * 
 * @param {String} psGridId - 그리드 ID
 * @param {String} psDataSetId - 데이터셋 ID
 */
function openDetailPopup(psGridId, psDataSetId){

    var appId = "app/itgcms/sysmgmt/03_rights/RightsApprovalDetail";
    
    // 선택된 그리드 로우 인덱스 조회
    var vnSelectedIdx = util.Grid.getIndex(app, psGridId);
    
    /** @type cpr.data.DataSet */
    var voDsList = app.lookup(psDataSetId);
    var voSelectedRow = voDsList.getRow(vnSelectedIdx);
    
    
    // 승인 상태에 따른 mode 설정
    var vsType = "";
    var aprvSttsSeCd = voSelectedRow.getValue("APRV_STTS_SE_CD");
    if (aprvSttsSeCd == "0" || aprvSttsSeCd == "1") {   // 대기,요청
        vsType = "CREATE";
    } else {    // 승인,반려
        vsType = "READ";
    }
    var vbIsAdmin = true;  // 관리자 유무 설정
    
    //팝업 호출 파라메터
    var initValue = {
        "type"   : vsType,
        "isAdmin": vbIsAdmin,
        "aplySn" : voSelectedRow.getValue("APLY_SN"), 
        "userId" : voSelectedRow.getValue("USER_ID")
    };
    
    util.Dialog.open(app, appId, "권한 승인 요청 상세", 900, 735, function(/*cpr.events.CUIEvent*/ e){
        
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
            var reloadYn = returnValue.reload;
            if (reloadYn != undefined) {
                // 권한 승인 목록 재조회
                doList();
            }
        }
               
    }, initValue);  
}

/**
 * 신청 유형 콤보박스 Item 노출에 대한 필터링 
 * 
 * @param {String} psCmbCtrlId      콤보박스 컨트롤 ID
 * @param {any} poDataObj           데이터 Object
 */
function setFilterByAplyTypeCombo(psCmbCtrlId, poDataObj) {
    
    /** @type cpr.controls.ComboBox */
    var vcComboBox = app.lookup(psCmbCtrlId);
    
    // 필터 초기화
    vcComboBox.clearFilter();
    
    // 검색 조건 변수 초기화
    var condition = "";
    
    /** @type String */
    var vsGroupAuthrtSeCd = poDataObj["GROUP_AUTHRT_SE_CD"];
    var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
    //var vsRoleDiv = vsGroupAuthrtSeCd.charAt(1);
    
    // 경찰공무원 및 교육부의 사업담당자 미표시
    if (vsInstTypeDiv == "4" || vsInstTypeDiv == "5") {
        condition = "CMMNS_CD_VALUE != '03'";
    }
    
    // 단위업무 메뉴신청 표시 조건 (여성가족부/중앙관리기관 인 경우)
    if (vsInstTypeDiv != "1" && vsInstTypeDiv != "2") {
        if (condition != "") {
            condition = condition + " && CMMNS_CD_VALUE != '05'";
        } else {
            condition = "CMMNS_CD_VALUE != '05'";    
        }
    }
    
    console.log("### condition: " + condition);
    
    if (!ValueUtil.isNull(condition)) {
        vcComboBox.setFilter(condition);
    } else {
        vcComboBox.clearFilter();
    }
    
    // 콤보박스 selection 초기화
    vcComboBox.clearSelection(false);
    vcComboBox.selectItem(0, false);
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    // 사용자 권한 승인 관리 Onload 서브미션 호출
		    util.Submit.send(app, "subOnload2", function(pbSuccess){
                if(pbSuccess){
                    // "clear" 강제 이벤트 발생 ('comBtnSearch')
                    util.Control.dispatchEvent(app, "comBtnSearch", "clear");
                    
                    // 승인관리자 권한이 없으면 알럿 표시후, 강제로 탭 닫기
                    if (!mbIsAdmin) {
                        util.Msg.alert(app, "승인관리자 권한이 없습니다.", null, function() {
                            app.getRootAppInstance().callAppMethod("closeSelectMdiItem", null);
                        }, "알림");
                        return;
                    }
                    
                    // 권한 승인 목록 조회
                    doList();
                }
            });
		}
	});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchClick(/* cpr.events.CUIEvent */ e){
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	var dmSearch = app.lookup("dmSearch");
    
    console.log("### onBtnSearchClick: ", dmSearch.getDatas());
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	// 검색조건 데이터 초기화
	util.DataMap.reset(app, "dmSearch");
	
	// 조회 기간(From ~ To) 설정
    util.DataMap.setValue(app, "dmSearch", "START_DATE", moment().format("YYYY0101"));
    util.DataMap.setValue(app, "dmSearch", "END_DATE", moment().format("YYYYMMDD"));
    
    // 승인기관 선택 및 기관명 검색 초기화
    var vcSrchRow2Layout = app.lookup("grpSrchRow2").getLayout();
    
    // 승인기관 기본값 설정
    var dsCmbAprvInst = app.lookup("dsCmbAprvInst");
    
    // 승인관리자 권한 체크
    var vnAprvAdminCnt = 0;     // 승인관리자 갯수로 체크
    dsCmbAprvInst.getRowDataRanged().forEach(function(row) {
        var tmpGroupAuthrtSeCd = row["GROUP_AUTHRT_SE_CD"];
        var vsRoleDiv = tmpGroupAuthrtSeCd.charAt(1);
        if (vsRoleDiv == "0" || vsRoleDiv == "1") {     // 시스템총괄관리자, 총괄관리자
            vnAprvAdminCnt++;
        }
    });
    
    mbIsAdmin = vnAprvAdminCnt > 0;
    
    if (!mbIsAdmin) {
        return;
    }
    
    var vnRowCnt = dsCmbAprvInst.getRowCount();
    var defInstNoVal = dsCmbAprvInst.getValue(0, "INST_NO");
    util.DataMap.setValue(app, "dmSearch", "APRV_INST_NO", defInstNoVal);
    
    // 승인기관 콤보박스 노출조건 설정
    if (vnRowCnt > 1) {
        // 기관 권한 여러개 일을때
        vcSrchRow2Layout.setColumnVisible(3, true);
    } else {
        // 주기관 권한 1개만 있을때
        vcSrchRow2Layout.setColumnVisible(3, false);
    }
    
    // 기관명 검색 필터 노출 조건 설정
    //var vsGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    
    /** @type cpr.controls.ComboBox */
    var cmbAprvInst = app.lookup("cmbAprvInst");
    
    // 선택된 승인기관 초기화
    cmbAprvInst.clearSelection(false);
    cmbAprvInst.selectItem(0, false);
        
    // 강제 selection-change 실행
    util.Control.dispatchEvent(app, "cmbAprvInst", "selection-change");
	
    app.lookup("grpSearch").redraw();
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    // 권한 승인 팝업 호출
    openDetailPopup("grdList", "dsList");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    console.log("=== onComPageIndex1Pagechange");
    
    /**
     * @type cpr.data.DataMap
     */
    var pageInfo = comPageIndex1.getAppProperty("pageInfo");
    console.log(pageInfo.getDatas());
    
    var pageRowCount = util.DataMap.getValue(app, "dmPageInfo", "pageRowCount");
    console.log(pageRowCount);
    
    // 권한 신청 목록 조회
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAprvInstSelectionChange(e){
    console.log("=== onCmbAprvInstSelectionChange");
    var cmbAprvInst = e.control;
    
    var dsCmbAprvInst = app.lookup("dsCmbAprvInst");
    
    // 검색 폼 레이아웃 2번째 로우
    var vcSrchRow2Layout = app.lookup("grpSrchRow2").getLayout();
    
    /** @type cpr.data.IDataRow */
    var voFindRow = util.DataSet.findRow(app, "dsCmbAprvInst", "INST_NO == '" + cmbAprvInst.value + "'");
    if (voFindRow) {
        var vsGroupAuthrtSeCd = dsCmbAprvInst.getValue(voFindRow.getIndex(), "GROUP_AUTHRT_SE_CD");
        util.DataMap.setValue(app, "dmSearch", "GROUP_AUTHRT_SE_CD", vsGroupAuthrtSeCd);
        
        // 신청 유형 필터링
        setFilterByAplyTypeCombo("cmbAplyType", voFindRow.getRowData());
        
        // 기관명 인풋 박스 노출조건 설정
        var vsRoleVal = vsGroupAuthrtSeCd.charAt(1);
        if (vsRoleVal == "0" || vsRoleVal == "1") {
            // 시스템총괄관리자 또는 총괄관리자
            vcSrchRow2Layout.setColumnVisible(2, true);
        } else {
            // 기관관리자 등
            vcSrchRow2Layout.setColumnVisible(2, false);
        }
    }
}
