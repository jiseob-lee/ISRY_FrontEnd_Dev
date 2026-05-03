/************************************************
 * @파일명 : bbsmcrList.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 21. 오후 4:05:42
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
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

function openBbsmcrDetail_1(initValue){
    util.Dialog.open(app, "app/couns/constt/bbsmcr/bbsmcrDetail_1", "(모바일)연계상담 상세", 940, 760, function(){
        
    }, initValue);
}

function openBbsmcrDetail_2(initValue){
    util.Dialog.open(app, "app/couns/constt/bbsmcr/bbsmcrDetail_2", "사후관리 상세", 940, 760, function(){
        
    }, initValue);
}


/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    var initValue;
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
               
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
	
    util.Submit.send(app, "subOnLoad", function(){      
        util.DataMap.setValue(app, "dmTab", "TAB", "1");
        doList();
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
//	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
	doList();
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){        /////////   111111111111111111
    var btn1 = e.control;
    //모바일탭
    var idx = util.Grid.getIndex(app, "grdList");
    var num = util.DataSet.getValue(app, "dsBoardList1", idx, "NUM");
    
    if(num == 1){
        
        //오픈채팅 상세
        var initValue={
            type : "READ",
            bbscttNo : util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd : util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_TYPE_SE_CD"),
        };
        
        openBbsmcrDetail_1(initValue);

    }else if(num == 2){
        
        //사후관리 상세
        var initValue={
            type : "READ",
            indexNo : util.DataSet.getValue(app, "dsBoardList1", idx, "INDEX_SN"),
            aftfctNo : util.DataSet.getValue(app, "dsBoardList1", idx, "AFTFCT_MNG_ESNTAL_NO")
        };
        
        openBbsmcrDetail_2(initValue);
        
    }
}

/*
 * 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){        //////////////  222222222222222222222
    //오픈채팅탭
    var btn2 = e.control;
    var idx = util.Grid.getIndex(app, "grdList2");
    var num = util.DataSet.getValue(app, "dsBoardList2", idx, "NUM");
    
    if(num == 1){
        //모바일연계상담 상세    
        var initValue={
            type : "READ",
            bbscttNo : util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd : util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_TYPE_SE_CD"),
        };
        openBbsmcrDetail_1(initValue);        
    }else if(num == 2){
        
        //사후관리 상세
        var initValue={
            type : "READ",
            indexNo : util.DataSet.getValue(app, "dsBoardList2", idx, "INDEX_SN"),
            aftfctNo : util.DataSet.getValue(app, "dsBoardList2", idx, "AFTFCT_MNG_ESNTAL_NO")
        };
        
        openBbsmcrDetail_2(initValue);
        
    }
        
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    var tab = app.lookup("tab1").getSelectedTabItem().id;
    util.DataMap.setValue(app, "dmTab", "TAB", tab);
    doList();
}

/*
 * "글쓰기" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    var initValue={
        type : "CREATE",
        tab : app.lookup("tab1").getSelectedTabItem().id
    };
    openBbsmcrDetail_1(initValue);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
