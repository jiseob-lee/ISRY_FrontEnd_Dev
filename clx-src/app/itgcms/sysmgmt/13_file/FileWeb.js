/************************************************
 * @파일명 : File.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 5. 14. 오후 4:36:17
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
    
    var initValue = "";
    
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
	//util.Submit.send(app, "subOnload", function(pbSuccess){
		//if(pbSuccess){
			
		//}
	//});
	var cmnMultifileUpload1 = app.lookup("cmnmultifileuploadweb1");
	cmnMultifileUpload1.setAppProperty("atfino", "21");
	cmnMultifileUpload1.setAppProperty("atcmflClNm", "0");
	cmnMultifileUpload1.callAppMethod("getFiles");
	
	//var cmnsinglefileupload1 = app.lookup("cmnsinglefileuploadweb1");
	//cmnsinglefileupload1.setAppProperty("atfino", "22");
	//cmnsinglefileupload1.setAppProperty("atcmflClNm", "0");
	//cmnsinglefileupload1.callAppMethod("getFiles");
	
	
	var cmnsinglefileupload21 = app.lookup("cmnsinglefileuploadweb1");
	cmnsinglefileupload21.setAppProperty("atfino", "23");
	cmnsinglefileupload21.setAppProperty("atcmflClNm", "0");
	cmnsinglefileupload21.callAppMethod("getFiles");
	
    
    var cmnsinglefileview2 = app.lookup("cmnsinglefileuploadweb2");
    cmnsinglefileview2.setAppProperty("atfino", "23");
    cmnsinglefileview2.setAppProperty("atcmflClNm", "0");
    cmnsinglefileview2.callAppMethod("getFiles");
    
    var dmValue = app.lookup("dmValue");
    dmValue.setValue("atfino", "23");
    dmValue.setValue("mngSn", "10");
    dmValue.setValue("serverFilename", "2023-02-07_2a2c0691-3a5a-44ac-904a-a94c04012c8b.png");
    
    dmValue.setValue("filename", "이미지1.png");
    dmValue.setValue("file", "http://10.33.2.59/upfile/idb/U15/MAIN/2023/3/8/2023-03-08_f49dc0e0-6a57-4d4e-a0b3-a2c4151b838a.png");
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
 * 파일 업로드에서 sendbutton-click 이벤트 발생 시 호출.
 * 파일을 전송하는 button을 클릭 시 발생하는 이벤트. 서브미션을 통해 전송 버튼에 대한 구현이 필요합니다.
 */
function onFld1SendbuttonClick(e){
	var fld1 = e.control;
	
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
	
	var cmnMultifileUpload1 = app.lookup("cmnmultifileuploadweb1");
	//cmnMultifileUpload1.callAppMethod("getText"); 
	
	//cmnMultifileUpload1.callAppMethod("send", test);
	cmnMultifileUpload1.send(test);
	
	//udc.getText();
	//udc.send();
	
}

function test() {
	var cmnsinglefileview1 = app.lookup("cmnsinglefileuploadweb2");
	cmnsinglefileview1.callAppMethod("getFiles");
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
	var btnRevise = e.control;
	var cmnsinglefileupload1 = app.lookup("cmnsinglefileuploadweb1");
	cmnsinglefileupload1.callAppMethod("send", test);
}

/*
 * "파일 팝업" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileSinglePopupWeb", "파일 팝업", 440, 240, function(e) {
        
        var dialog = e.control;
        
        //dialog.addEventListener("before-unload")
        //console.log("closing....");
        
        if (dialog.returnValue != null) {
            
            var returnValue = dialog.returnValue;
            
            //console.log("returnValue", returnValue);
        }
        
    }, {"atfino" : 26, "atcmflClNm" : 1});
}

/*
 * "Button" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    util.Msg.alert(app, app.lookup("ipb3").value);
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
/*
function onIpb3ValueChange(e){
    var ipb3 = e.control;
    console.log("ipb3", ipb3.value);
    var cmnfiledown2 = app.lookup("cmnfiledown2");
    cmnfiledown2.setAppProperty("file", ipb3.value);
}
*/

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
/*
function onIpb2ValueChange(e){
    var ipb2 = e.control;
    console.log("ipb2", ipb2.value);
    var cmnfiledown2 = app.lookup("cmnfiledown2");
    cmnfiledown2.setAppProperty("path", ipb2.value);
}
*/

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
/*
function onIpb1ValueChange(e){
    var ipb1 = e.control;
    console.log("ipb1", ipb1.value);
    var cmnfiledown2 = app.lookup("cmnfiledown2");
    cmnfiledown2.setAppProperty("filename", ipb1.value);
}
*/

/*
 * "파일 멀티 팝업" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "파일 멀티 팝업", 680, 340, function(e) {
        
        var dialog = e.control;
        
        //dialog.addEventListener("before-unload")
        //console.log("closing....");
        
        if (dialog.returnValue != null) {
            
            var returnValue = dialog.returnValue;
            
            //console.log("returnValue", returnValue);
        }
        
    }, {"atfino" : 27, "atcmflClNm" : 2});
}
