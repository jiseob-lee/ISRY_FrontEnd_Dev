/************************************************
 * @파일명 : evlScoreIdnty.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 11. 오전 10:49:53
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

    var dmSearch = app.lookup("dmSearch");    
    dmSearch.setValue("RLVT_YR", app.lookup("cmb1").value);         // 해당년도    
    dmSearch.setValue("EVL_GROUP_SE_CD", app.lookup("cmb2").value); // 그룹선택
    dmSearch.setValue("EVL_TME_SE_CD", app.lookup("cmb3").value);   // 회차선택
    
    console.log("그룹선택 ::::::::" + app.lookup("cmb2").value);
    
	//조회 서브미션 호출
	util.Submit.send(app, "subEvlScoreMngList", function(pbSuccess){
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
	
	app.lookup("cmb1").value = moment().format('YYYY');    
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
	
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    
    var combo1 = app.lookup("cmb1");
    var combo2 = app.lookup("cmb2");
    
    console.log(combo1.value);
    
    if(combo1.value =="value2"){
        combo2.addItem(new cpr.controls.Item("동료 상담원","value2"));
    } 
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = e.control;
    
    var combo2 = app.lookup("cmb2");
    var combo3 = app.lookup("cmb3");
    
    console.log(combo2.value);
    
    if(combo2.value == "value2"){
        combo3.addItem(new cpr.controls.Item("1회차", "value2"));
        combo3.addItem(new cpr.controls.Item("2회차", "value3"));
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    dmSearch.setValue("RLVT_YR", moment().format("YYYY"));
    
    util.Control.redraw(app, "grpSearch");
}
