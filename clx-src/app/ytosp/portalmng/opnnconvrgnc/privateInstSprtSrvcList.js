/************************************************
 * @파일명 : PrivateInstSprtSrvc.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2023. 8. 26. 오전 9:26:36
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {Boolean} pbReSearchYn 재조회 여부
 */
function selectMdiItem(pnItemId, pbReSearchYn) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    if (pnItemId == 1){
        doList();        
    }
}
exports.selectMdiItem = selectMdiItem;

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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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

    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			
		}
	});
	doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	    var btnSearch = e.control;
    doList();
//	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
	
//	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearchParam");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgDetail = app.lookup("dmSearchParam");
            dmOrgDetail.setValue("INST_NO", instNo);
            
            var sipb1 = app.lookup("sipb1");
            sipb1.value = instNm;
        }
        
    }, {
        "orgCode": ""
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e){
    var grdBoardList = e.control;
//    console.log("1::"+app.lookup("grdBoardList").getSelectedRow().getValue("INDEX_SN"));
//    console.log("2::"+util.DataSet.getValue(app, "dsBoardList", 0, "INDEX_SN"));
    setDtlData("READ");
}

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 * @param {"CREATE" | "READ"} pbType 게시글 상세 조회 타입
 */
function setDtlData(psType) {
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    if(app.lookup("grdBoardList").getSelectedRow().getValue("PRGRS_STTS_SE_CD") == '1'){
        psType="CREATE";
    }else{
        psType="READ";    
    }
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    voDmDtlParam.setValue("INDEX_SN", voDsBoardList.getValue(vnRowIdx, "INDEX_SN"));
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", voDmDtlParam.getDatas(),psType);
        }
    });

    // 게시판 작성 탭 이동
    selectMdiItem(2);
}