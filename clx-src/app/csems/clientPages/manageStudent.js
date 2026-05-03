/************************************************
 * @파일명 : ${filename}
 * @프로그램명 :  
 * @작성자 : ${user}
 * @작성일자: ${date} ${time}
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
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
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
 * "입소대상자 수정" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/registStudent", "입소대상자 상세", 940, 760, function(){
//    util.Dialog.open(app, "app/csems/clientPages/registStudent", "입소대상자 상세", 1400, 860, function(){
    });

//    var btnSave = e.control;
//    util.openMainMenu(app, "app/csems/clientPages/registStudent", "입소대상자 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * "서류작성" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/applyEntrance", "참가신청서", 940, 760, function(){
//    util.Dialog.open(app, "app/csems/clientPages/applyEntrance", "참가신청서", 1400, 860, function(){
    });

//    var btn1 = e.control;
//    util.openMainMenu(app, "app/csems/client/csems_sc_cli_30", "참가신청서", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * "동의서 작성" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/agreement", "참가자 동의서", 940, 760, function(){
    });

//    var btn4 = e.control;
//    util.openMainMenu(app, "app/csems/client/csems_sc_cli_31", "참가자 동의서", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * "설문지 작성" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeStudent", "사전설문지(청소년 작성)", 940, 760, function(){
    });

//    var btn5 = e.control;
//    util.openMainMenu(app, "app/csems/survey/surveyBeforeStudent", "사전설문지(청소년 작성)", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * "설문지 작성" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeProtector", "사전설문지(보호자 작성)", 940, 760, function(){
    });

//    var btn6 = e.control;
//    util.openMainMenu(app, "app/csems/survey/surveyBeforeProtector", "사전설문지(보호자 작성)", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * "첨부파일 관리" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/papersEtc", "작성서류 및 기타서류 첨부", 940, 760, function(){
    });


//    var btn7 = e.control;
//    util.openMainMenu(app, "app/csems/clientPages/papersEtc", "작성서류 및 기타서류 첨부", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}
