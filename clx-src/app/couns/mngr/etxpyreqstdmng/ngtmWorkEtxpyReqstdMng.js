/************************************************
 * @파일명 : ngtmWorkEtxpyReqstdMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 4. 오전 9:48:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 8, Kim MyeongHee]디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var nwYear = moment().format("YYYY");
var nwMonth = moment().format("MM");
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
	
	var dmSearch = app.lookup("dmSearch");
	
	dmSearch.setValue("yyyyMm", moment().format("YYYYMM"));
	
	util.Control.redraw(app, "grpSearch");
	
//	doList();
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    
    dmSearch.setValue("yyyyMm", moment().format("YYYYMM"));
		
    util.Control.redraw(app, "grpSearch");
}



/*
 * 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var vnMonth = Number(nwMonth) - 1;
    console.log(vnMonth);
    
    var vnDate = moment().year(nwYear).month(vnMonth);
    var preDate = vnDate.subtract(1, "M");
    
    nwYear = preDate.format("YYYY");
    nwMonth = preDate.format("MM");
    
    app.lookup("opt1").value = nwYear + "년 " + nwMonth + "월";
}


/*
 * 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    var vnMonth = Number(nwMonth) - 1;
    console.log(vnMonth);
    
    var vnDate = moment().year(nwYear).month(vnMonth);
    var ntDate = vnDate.add(1, "M");
    
    nwYear = ntDate.format("YYYY");
    nwMonth = ntDate.format("MM");
    
    app.lookup("opt1").value = nwYear + "년 " + nwMonth + "월";
}


/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
//    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
//    console.log("voRowData : ", voRowData);
//    var param = { selectedRowData : voRowData };

    var initValue = {
                userId : app.lookup("grdList").getSelectedRow().getValue("USER_ID"),
                yyyymm : app.lookup("dtiCrtrYm").value
            }
    
    util.Dialog.open(app, "app/couns/mngr/etxpyreqstdmng/ngtmWorkEtxpyReqstdMng_dtl", "야간근무수당신청", 940, 760, function(){
        
    }, initValue); 
//    }, param);
}

/*
 * "출력" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var initValue = {
                userId : app.lookup("grdList").getSelectedRow().getValue("USER_ID"),
                yyyymm : app.lookup("dtiCrtrYm").value
            }
    
    util.Dialog.open(app, "app/couns/mngr/etxpyreqstdmng/ngtmWorkEtxpyReqstdMng_dtl", "야간근무수당신청", 940, 760, function(){
    
    }, initValue);    

}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var initValue = {
                userId : app.lookup("grdList").getSelectedRow().getValue("USER_ID"),
                yyyymm : app.lookup("dtiCrtrYm").value
            }
    
    util.Dialog.open(app, "app/couns/mngr/etxpyreqstdmng/ngtmWorkEtxpyReqstdMng_dtl", "야간근무수당신청", 940, 760, function(){
    
    }, initValue);    

}
