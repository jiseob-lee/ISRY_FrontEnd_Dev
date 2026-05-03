/************************************************
 * @파일명 : PopupTest.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 6. 21. 오후 7:20:26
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
 * 목록 데이터 조회 서브미션 호출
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
 * 데이터 저장 서브미션 호출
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
	
//	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
	
}

/*
 * "기관 검색 팝업" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관 검색 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            
            var txa1 = app.lookup("txa1");
            txa1.value = JSON.stringify(dialog.returnValue.getDatas());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "시군구 팝업" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/SiGunGu", "시군구 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var txa2 = app.lookup("txa2");
            //txa4.value = dialog.returnValue;
            txa2.value = JSON.stringify(returnValue.getDatas());
            console.log("Datas", returnValue.getDatas());
            
            //var txa2 = app.lookup("txa2");
            //txa2.value = dialog.returnValue;
        }
    }, {"orgCode" : ""});
    
}

/*
 * "종사자 팝업" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자 복수 검색 팝업", 1140, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var txa3 = app.lookup("txa3");
            txa3.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("datas", returnValue.getRowDataRanged());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "종사자 팝업 싱글" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 단일 검색 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var txa4 = app.lookup("txa4");
            //txa4.value = dialog.returnValue;
            txa4.value = JSON.stringify(returnValue.getDatas());
            //console.log("Datas", returnValue.getDatas());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "도로명 주소 팝업" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    var btn5 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var txa5 = app.lookup("txa5");
            //txa4.value = dialog.returnValue;
            txa5.value = JSON.stringify(returnValue.getDatas());
            console.log("Datas", returnValue.getDatas());
            
            //var tmpArr = dialog.returnValue.split("|");
            
            //var searchinputAddr = app.lookup("searchinputAddr");
            //searchinputAddr.value = tmpArr[0];
            //var ipbAddrDetail = app.lookup("ipbAddrDetail");
            //ipbAddrDetail.value = tmpArr[1];
            //var ipbZipno = app.lookup("ipbZipno");
            //ipbZipno.value = tmpArr[2];
            
            //var cmb4 = app.lookup("cmb6");
            //var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            //for (var i=0; i < cmb4Items.length; i++) {
                //if ((tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() == cmb4Items[i].label.trim()) {
                    //cmb4.value = cmb4Items[i].value;
                    //break;
                //}
            //}
        }
    });
    
}

/*
 * "주소록 멀티" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/14_address/AddressMulti", "주소록 복수 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var txa6 = app.lookup("txa6");
            txa6.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("datas", returnValue.getRowDataRanged());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "주소록 싱글" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/14_address/AddressSingle", "주소록 단일 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var txa7 = app.lookup("txa7");
            //txa4.value = dialog.returnValue;
            txa7.value = JSON.stringify(returnValue.getDatas());
            console.log("Datas", returnValue.getDatas());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "내담자 멀티" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ClientMulti", "내담자 멀티 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var txa8 = app.lookup("txa8");
            //txa4.value = dialog.returnValue;
            txa8.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("Datas", returnValue.getRowDataRanged());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "내담자 싱글" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ClientSingle", "내담자 단일 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var txa9 = app.lookup("txa9");
            //txa4.value = dialog.returnValue;
            txa9.value = JSON.stringify(returnValue.getDatas());
            console.log("Datas", returnValue.getDatas());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "그룹 주소록" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/address_group/AddressGroup", "그룹 주소록", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var txa10 = app.lookup("txa10");
            //txa4.value = dialog.returnValue;
            txa10.value = JSON.stringify(returnValue.getRowDataRanged());
            console.log("Datas", returnValue.getRowDataRanged());
        }
    }, {"orgCode" : ""});
    
}

/*
 * "자격증" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/CertiSingle", "자격증 검색 팝업", 940, 760, function(e) {

        var dialog      = e.control;
        var returnValue = dialog.returnValue;

        if (returnValue != null) {
            
            var txa11 = app.lookup("txa11");
            txa11.value = JSON.stringify(returnValue);
        }
    }, {"outcCnMlsfcSeCd" : app.lookup('cmb1').value});
}
