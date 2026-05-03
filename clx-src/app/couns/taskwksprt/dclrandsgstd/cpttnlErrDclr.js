/************************************************
 * @파일명 : cpttnlErrDclr.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 12. 오후 4:49:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 


/* 오늘 날짜로 조회하기
 * AND (AA.FRST_REG_DT >= TO_DATE(TO_CHAR(SYSDATE,'YYYYMMDD') || '000000', 'YYYYMMDDHH24MISS')
    AND AA.FRST_REG_DT  <   TO_DATE(TO_CHAR(SYSDATE,'YYYYMMDD') || '000000', 'YYYYMMDDHH24MISS')+1)
 * 
 * 
 */







/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001"); // 삭제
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
	util.Submit.send(app, "subSave", function(pbSuccess){  // 수정 등록 삭제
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
	// console.log("onBodyLoad");
	// 화면 구성시 필요한 데이터 조회

	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		  app.lookup('cmb1').selectItem(0); // selectBox 1번째
          app.lookup('cmb2').selectItem(0); // selectBox 2번째
          app.lookup("cmnDaterangePicker").startDate = moment().format("YYYYMMDD");
          app.lookup("cmnDaterangePicker").endDate = moment().format("YYYYMMDD");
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
	/*if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	*/
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
    util.Control.redraw(app, "grpSearch");
}



/*
 * "글쓰기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    var initValue = {
        type : "CREATE"
    }    
    util.Dialog.open(app, "app/couns/taskwksprt/dclrandsgstd/cpttnlErrDclr_reg", "전산오류 신고 등록", 940, 760, function(){
        // 글을 다 쓰고 난 후....(app.close를 하므로 여기로 온다.)
        doList();
    }, initValue);
  
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    
    doList();
}

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    // noticeBoardList.clx
    var vcEmbDtl = app.lookup("grpData");    // 전체 선택
    var voDsBoardList = app.lookup("dsList");   // 게시글 받아오는 데이터 셋.
    var voDmDtlParam = app.lookup("dmDtlParam"); // 게시글 번호 받아와야 한다.
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    voDmDtlParam.setValue("NTABRD_ESNTAL_NO", msBoardId);
    
    if (psType == "CREATE") { // 신규
        
        var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
        voDmDtlParam.setValue("FRST_RGTR_NM", voUserNm);
        voDmDtlParam.setValue("FRST_REG_DT", util.DataMap.getValue(app, "dmTime", "strToday"));
        
    } else if (psType == "READ") {
        
        var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e){
    
         
    var btn4 = e.control;
    //신규저장시 디테일로 brdseq값 전달            
    var vnBbsENo = app.lookup("subSave").getMetadata("BBSCTT_ESNTAL_NO");   // 서브미션에서 게시글 번호 얻어오기
        
    // 내가 여기에 보낸 값들이 전산오류 신고 등록에 보내진다.
    // 여기서 부터 유효한 것들. 위에 것은 무시하기
    var initValue = {        
        data :   app.lookup("grdBoardList").getSelectedRow().getRowData()
    }   
    console.log("넘겨준 값: "+ app.lookup("grdBoardList").getSelectedRow().getRowData());
    
    util.Dialog.open(app, "app/couns/taskwksprt/dclrandsgstd/cpttnlErrDclr_Detail", "전산오류 신고 등록", 940, 760, function(){
        // 닫기 버튼을 누를 때 하는 것
         doList();
    },initValue); 
    
}
