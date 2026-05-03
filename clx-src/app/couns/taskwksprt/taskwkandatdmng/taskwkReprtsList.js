/************************************************
 * @파일명 : taskwkReprts.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 3. 오후 5:53:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    var grdList = app.lookup("grdList");
    for(var i=3; i<grdList.columnCount-1; i++){
        grdList.columnVisible(i, false);
    }
    
    var deptCd = app.lookup("dmSearch").getValue("DEPT_CD");
    
    if (deptCd == "324") {  // 사이버상담 
        for(var i=3; i<10; i++){
            grdList.columnVisible(i, true);
        }
    }else if(deptCd == "325") {  // 사이버아웃리치
        grdList.columnVisible(6, true);
        grdList.columnVisible(10, true);
        grdList.columnVisible(11, true);
    }else if(deptCd == "326") {  // 모바일상담
        for(var i=12; i<17; i++){
            grdList.columnVisible(i, true);
        }
    }else{
        for(var i=3; i<grdList.columnCount-1; i++){
            grdList.columnVisible(i, true);
        }
    }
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

function setDefaultDeptCd(){
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsCombDeptCd"); 
    var vcDeptCombo = app.lookup("cmb2");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    util.Control.redraw(app, "grpSearch");
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 데이터맵(dmSearch) 데이터 초기화
    util.DataMap.reset(app, "dmSearch");
    
	var voDtMap = app.lookup("dmSearch");
	
	// 조회 기간(From ~ To) 설정
    voDtMap.setValue("START_DATE", moment().format("YYYY0101"));
    voDtMap.setValue("END_DATE", moment().format("YYYYMMDD"));
    
    // 로그인 정보에서 그룹권한구분코드(GROUP_AUTHRT_SE_CD) 조회
    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    console.log("GROUP_AUTHRT_SE_CD = " + userGroupAuthrt);
    
    app.setAppProperty("userGroupAuthrt", userGroupAuthrt);
    
    // 로그인 정보에서 부서코드(DEPT_CD) 조회
    var userDept = util.Auth.getUserInfo(app, "DEPT_CD");
    console.log("DEPT_CD = " + userDept);
    
    // (2023-01-03 : 추후 수정필요!) → (2023.03.08 권한 변경으로 인한 수정진행!)
    // 사용자의 그룹권한구분코드 값이 '340' 인 경우 종사자 or 기관-담당자 → 부서 검색과 이름/아이디 검색 란 숨김
    // 이외의 값인 경우 관리자로 분류 
    if (userGroupAuthrt == "340") {
        var vsGrp2 = app.lookup("grp2").getLayout();
        vsGrp2.setColumnVisible(0, false);
        vsGrp2.setColumnVisible(2, false);
        
    }
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    // 상담관리자 권한이면 검색할 부서코드 기본값 설정
		    setDefaultDeptCd();
			doList();
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
	
	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;

    var value = app.lookup("ipb1").value;
    var chkValue = app.lookup("cbg1").value;
    console.log("입력값::"+value+"//체크박스::"+chkValue);
//    console.log("공백 제거:" + value.replace(/ /g, '') + "/");
//    console.log("입력길이:" + value.length + "/");
//	console.log(app.lookup("cbg1").getSelectedIndices());

    if(chkValue == "" || chkValue == null) {
        
        if (value.length != 0) {
            
            if (value.replace(/ /g, '') == "") {
                
                util.Msg.alert(app, "제대로 된 검색어를 입력해주세요.", null, null, "안내");
                return false;
                
            } else {
                
                util.Msg.alert(app, "검색어를 선택해주세요.", null, null, "안내");
                return false;
                
            }
            
        }
        
    } else {
        
        if (value.trim() == "") {
            
            util.Msg.alert(app, "검색어를 입력해주세요.", null, null, "안내");
            return false;
            
        }
        
    }
	
//	if(chkValue != ""){
//        if(value.trim() == ""){
//            
//            util.Msg.alert(app, "검색어를 입력하세요.", null, null, "안내");
//            return false;
//        }
//        
//    } else if (chkValue == null) {
//        
//        if(value.trim() == ""){
//            
//            util.Msg.alert(app, "검색어를 선택해주세요.", null, null, "안내");
//            return false;
//        }
//            
//    } else {
//        
//        if (value.trim() != "") {
//            
//            util.Msg.alert(app, "검색어를 선택해주세요.", null, null, "안내");
//            return false;
//            
//        }
//        
//    }
	
	
	app.lookup("dmPage").setValue("pageNo", 1);
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
    util.DataMap.reset(app, "dmSearch");

    var voDtMap = app.lookup("dmSearch");

    voDtMap.setValue("START_DATE", moment().format("YYYY0101"));
    voDtMap.setValue("END_DATE", moment().format("YYYYMMDD"));
    
    setDefaultDeptCd();
	
}

/*
 * 버튼(btnCell)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCellClick(e){
    var btnCell = e.control;
    
    var voRowData = util.Grid.getDataRow(app, "grdList").getRowData();
    var param = {
        selectedRowData: voRowData
    }
    
    var userGroupAuthrt = app.getAppProperty("userGroupAuthrt");
    // 상담관리자인 경우 콤보박스에 선택 부서코드 전달
    if (userGroupAuthrt != "340") {
        param["DEPT_CD"] = app.lookup("dmSearch").getValue("DEPT_CD");
    }
    
    if (voRowData["TASKWK_REPRTS_INDEX_SN"] != null && voRowData["TASKWK_REPRTS_INDEX_SN"] > 0 ) {
        util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/taskwkReprtsDetail", "업무 보고서 상세", 1050, 760, function(/* cpr.events.CUIEvent */ e){
            /**@type cpr.controls.Dialog */
            var dialog = e.control;
            var returnValue = dialog.returnValue;
            
            if (!ValueUtil.isNull(returnValue)) {
                console.log("returnValue : ", returnValue);
                var eventType = returnValue.type;
                if (ValueUtil.isNull(eventType)) return;
                
                if (eventType == "reload") {
                    doList();
                }
            }
        }, param);
        
    }else{
        // 로그인한 사용자가 본인인 경우만 업무보고서 등록할 수 있다.
        var userId         = util.Auth.getUserInfo(app, "USER_ID"); // 로그인 사용자ID
        if (userId != voRowData["CNSLTNT_ID"]) {
            console.log("본인계정 아님!!!");
            util.Msg.alert(app, "본인 업무보고서만 등록가능합니다.");
            return false;
        }
        
        util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/taskwkReprtsInsert", "업무 보고서 등록", 940, 760, function(){
            doList();
        }, param);
    }
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    
    doList();
}