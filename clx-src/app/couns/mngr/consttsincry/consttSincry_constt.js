/************************************************
 * @파일명 : consttSincry_constt.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 9. 오후 2:20:18
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 6. 8,Kim MyeongHee] 디자인
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var arr = ["opt8","cmb2"];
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
	
	app.lookup("dti1").value = moment().format("YYYYMM");
	
	app.lookup("subList").getResponseData(0).alias = "ds2";
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess){
			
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
 * "일별" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var btnval = app.lookup("btnReset").value;
    var arr = ["opt8","cmb2"];
    
    if(btnval == "일별"){
        util.Control.setVisible(app, false, arr);
        
        util.Control.reset(app, "grdList");
        
        app.lookup("btnReset").value = "상담자별";
        
    } else {
        util.Control.setVisible(app, true, arr);
        
        util.Control.reset(app, "grdList");
        
        app.lookup("btnReset").value = "일별";
    }
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    console.log(app.lookup("btn2").enabled);
    if(app.lookup("btn2").enabled){
        
        app.lookup("subList").getResponseData(0).alias = "ds1";
    } else {
        app.lookup("subList").getResponseData(0).alias = "ds2";     
    }
    
    app.lookup("subList").send();
    
}

/*
 * "상담원별" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    util.Control.setVisible(app, true, arr);
        
    util.Control.reset(app, "grdList");
    
    btn2.enabled = false;
    
    app.lookup("btn3").enabled = true;
    app.lookup("dti1").calendarType = "yearmonth";
    app.lookup("dti1").format = "YYYYMM";
    app.lookup("dti1").mask = "YYYY" + "년" + "MM" + "월";
    app.lookup("grdList").footer.visible = true;
    
}

/*
 * "일별" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    util.Control.setVisible(app, false, arr);
        
    util.Control.reset(app, "grdList");
    
    btn3.enabled = false;
    
    app.lookup("btn2").enabled = true;
    app.lookup("dti1").calendarType = "yearmonthdate";
    app.lookup("dti1").format = "YYYYMMDD";
    app.lookup("dti1").mask = "YYYY" + "년" + "MM" + "월" + "DD" + "일";
    app.lookup("grdList").footer.visible = false;
}
