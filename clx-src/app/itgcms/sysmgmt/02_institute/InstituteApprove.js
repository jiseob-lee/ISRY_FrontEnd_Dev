/************************************************
 * @파일명 : InstituteApprove.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 9. 12. 오후 1:47:50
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
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	var paraCn = app.getAppProperty("PARA_CN");
	
	var dmSearch = app.lookup("dmSearch");
	dmSearch.setValue("SIX", paraCn);
	
    util.DataMap.setValue(app, "dmSearch", "REG_DT_FROM", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "REG_DT_TO", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    util.Control.redraw(app, "grpSearch"); 	
	
    var appheader = app.lookup("appheader");
    if (paraCn == "onlySix") {
        appheader.setAppProperty("title", "자원제공기관승인");
    }
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 버튼(btnDetail)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetailClick(e){
	var btnDetail = e.control;
	
	var dsList = app.lookup("dsList");
	var grdList = app.lookup("grdList");
	
    var orgCode = dsList.getRowData(grdList.getSelectedRowIndex())["INST_NO"];
    
    var dmSearch = app.lookup("dmSearch");
    
    if (dmSearch.getValue("REJECT_YN") == "Y") {  // 반려된 내역
    
        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_3", "기관 상세 조회", 940, 760, function(e) {
            
            var dialog = e.control;
            
        }, {"orgCode" : orgCode});
        
    } else {  // 신청 내역

        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_2", "기관 상세 정보 설정", 940, 760, function(e) {
            
            var dialog = e.control;
            
        }, { "orgCode" : orgCode, "readOnly" : "1" });
    }
}

/*
 * "승인" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
	var dsList = app.lookup("dsList");
	var grdList = app.lookup("grdList");
	
	var orgCode = dsList.getRowData(grdList.getSelectedRowIndex())["INST_NO"];
	
	var dmParam = app.lookup("dmParam");
	dmParam.setValue("INST_NO", orgCode);
	
	console.log("승인 INST_NO", orgCode);
	
	util.Submit.send(app, "subApprove", function(pbSuccess) {
		if (pbSuccess) {
			util.Msg.alert(app, "승인 처리되었습니다.", null, function(){
				 doList();
			 });
		}
	});
}

/*
 * "반려" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var grdList = app.lookup("grdList");
	
	var dsList = app.lookup("dsList");
	
	var instNo = grdList.getDataRow(grdList.getSelectedRowIndex()).getValue("INST_NO");	
	var instNm = grdList.getDataRow(grdList.getSelectedRowIndex()).getValue("INST_NM");
	var aprvYn = grdList.getDataRow(grdList.getSelectedRowIndex()).getValue("APRV_YN");
	var autzrId = grdList.getDataRow(grdList.getSelectedRowIndex()).getValue("AUTZR_ID");
	var frstRgtrNm = grdList.getDataRow(grdList.getSelectedRowIndex()).getValue("FRST_RGTR_NM");
	
	var initValue = { "INST_NO" : instNo, "INST_NM" : instNm, "FRST_RGTR_NM" : frstRgtrNm };

	//console.log("반려 정보", initValue);

    if (ValueUtil.isNull(initValue["INST_NO"])) {
        util.Msg.alert(app, "기관을 선택해주시기 바랍니다.");
        return;
    }
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/ApproveGiveBackReason", "기관 승인 반려 사유 입력" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if (!ValueUtil.isNull(returnValue)) {
            doList("save");
        }
        	    
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
	var comBtnSearch1 = e.control;
	
	var dmSearch = app.lookup("dmSearch");
	dmSearch.clear();
	
//    util.DataMap.setValue(app, "dmSearch", "REG_DT_FROM", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
//    util.DataMap.setValue(app, "dmSearch", "REG_DT_TO", DateUtil.getFewMonthAgoDate(1, 0)['endDate']); 	
	
	util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
	var comBtnSearch1 = e.control;
	
	doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var dsList = app.lookup("dsList");
    var grdList = app.lookup("grdList");
    var dmSearch = app.lookup("dmSearch");
    var aplyDt = null;
    
    var orgCode = dsList.getRowData(grdList.getSelectedRowIndex())["INST_NO"];
    
    if ("Y" == dmSearch.getValue("REJECT_YN")) {
        aplyDt = dsList.getRowData(grdList.getSelectedRowIndex())["APLY_DT"];
    }
    var dmSearch = app.lookup("dmSearch");
    // 주석 처리 별도의 팝업으로 처리 하기로 함.
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrgRenameManagePop", "기관 승인요청 상세 조회", 940, 760, function(e) {
            
        var dialog = e.control;
        doList();
            
    }, {"INST_NO" : orgCode,"APLY_DT" : aplyDt});
//    if (dmSearch.getValue("REJECT_YN") == "Y") {  // 반려된 내역
//    
//        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_3", "기관 상세 조회", 940, 760, function(e) {
//            
//            var dialog = e.control;
//            
//        }, {"orgCode" : orgCode});
//        
//    } else {  // 신청 내역
//
//        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_2", "기관 상세 정보 설정", 940, 760, function(e) {
//            
//            var dialog = e.control;
//            
//        }, { "orgCode" : orgCode, "readOnly" : "1" });
//    }
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
    
}
