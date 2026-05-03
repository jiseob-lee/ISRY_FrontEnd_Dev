/************************************************
 * @파일명 : ofwkUpcsdClng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 25. 오후 1:48:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 * - 디자인 : Kim.MyeongHee 2022-07-26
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
		
		console.log("dmPage 0000 :::::::::::::::" + app.lookup("dmPage").getValue("totalCount"));
		if(app.lookup("dmPage").getValue("totalCount") == 0){
		    app.lookup("comPageIndex").visible = false;
		}else{
		    app.lookup("comPageIndex").visible = true;
		}
		
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			var ret = app.lookup("subSave").getMetadata("retVal");
			console.log("ret: ",ret);
			if(ret == "1"){
				doList("save");
			}else{
				util.Msg.alert(app, "일괄생성을 실패하였습니다.", null, null, "일괄생성 안내");
			}
			
		}else{
			util.Msg.alert(app, "일괄생성을 실패하였습니다.", null, null, "일괄생성 안내");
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
	app.lookup('comDateRangePicker3').startDate = moment().format('YYYYMM01');
	app.lookup('comDateRangePicker3').endDate = moment().format('YYYYMMDD');
	app.lookup('rdb2').selectItem(0);
	app.lookup('ipb2').value = '';
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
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
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
//	
	
	    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
	
	var value = app.lookup("ipb2").value;
    var chkValue = app.lookup("rdb1").value;
//    console.log("입력값::"+value+"//체크박스::"+chkValue);
    
    if(chkValue != null && chkValue != ""){
        if(value.length == 0 && chkValue.length > 0){
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("rdb1").value = ""; 
            return false;
        }
        
    } else {
        if(value.length > 0){
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("ipb2").value = ""; 
            return false;
        }
        
    }
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	util.Control.reset(app, "grpSearch");
	app.lookup('comDateRangePicker3').startDate = moment().format('YYYYMM01');
	app.lookup('comDateRangePicker3').endDate = moment().format('YYYYMMDD');
	app.lookup('rdb2').selectItem(0);
	app.lookup('ipb2').value = '';
	    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
	
	util.Control.redraw(app, "grpSearch");
}



/*
 * "확인/승인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    //var voRowData = btn1.getSelectedRow().getRowData();
    var voRowData = app.lookup('grdList').getSelectedRow().getRowData();
    var param = {
     	selectedRowData : voRowData
     }
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/ofwkUpcsdClng_btn", "퇴근미처리 상세", 600, 350, function(){
        
    },param);
}

/*
 * "일괄생성" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e){
	var btnAdd = e.control;
	doSave();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
	var comPageIndex = e.control;
	doList();
}

/*
 * "Button" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	
	var voRowData = app.lookup('grdList').getSelectedRow().getRowData();
    var param = {
     	selectedRowData : voRowData
     }
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/ofwkUpcsdClng_btn", "확인/승인", 600, 350, function(){
        doList();
    },param);
}

/*
 * "일괄생성" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick2(e){
	var btnAdd = e.control;
	doSave();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange2(e){
	var comPageIndex = e.control;
	doList();
}
