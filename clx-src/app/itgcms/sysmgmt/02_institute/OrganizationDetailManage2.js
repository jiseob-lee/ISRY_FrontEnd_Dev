/************************************************
 * MemberGroupDetailManage.js
 * Created at 2021. 11. 26. 오전 10:43:28.
 *
 * @author Lee.Ji.Seob
 ************************************************/

var util = createCommonUtil();

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchInputSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var searchInput = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        /** @type cpr.data.DataMap */
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            var cmb4 = app.lookup("cmb4");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + " - " + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
    
    /*
    var voRootIns = app.getRootAppInstance();
    voRootIns.openDialog("app/itgcms/sysmgmt/05_user/JusoModal", {
        height : 485,
        width : 690
    }, function(dialog) {
        dialog.addEventListener("close", function(e){
            //TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
            var voRtrnVal = e.returnValue;
            //alert(voRtrnVal);
            //alert(dialog.returnValue);
            
            var tmpArr = dialog.returnValue.split("|");
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = tmpArr[0];
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = tmpArr[1];
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = tmpArr[2];
            
            var cmb4 = app.lookup("cmb4");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmpArr[3] + " - " + tmpArr[4]).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
            
        });
    });
    */
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue =  app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    dmOrgCode.setValue("orgCode", initValue.orgCode);

    util.Submit.send(app, "subOrganizationDetail", function(){
        
        var dmOrgDetail = app.lookup("dmOrgDetail");
        
        console.log(dmOrgDetail.getDatas());
        util.Msg.alert(app, dmOrgDetail.getValue("ORG_NAME"));
        
        //app.lookup("grpData").redraw();
        /*
        var comboBox_1 = app.lookup("cmb4");
        
        var dsAddrArea = app.lookup("dsAddrArea");
        var arr = dsAddrArea.getRowDataRanged();
        console.log(arr);
        for (var i=0; i < arr.length; i++) {
            console.log(arr[i]["CTPV_SGG_CD"]);
            comboBox_1.addItem(new cpr.controls.Item(
                arr[i]["CTPV_NM"] + " - " + arr[i]["SGG_NM"], arr[i]["CTPV_SGG_CD"]
            ));
        }
        */
    });

}


/*
 * "저장" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var dsAttcFileNo = app.lookup("dsAttcFileNo");
    var dmParam = app.lookup("dmParam");
    
    var vaFiles = new Array();
    
    var fileArray = ["fin1", "fin2", "fin3", "fin4", "fin5", "fin6", "fin7", "fin8", "fin9", "fin10", "fin11"];
    for (var i = 0; i < fileArray.length; i++) {
	    var fin = app.lookup(fileArray[i]);
	    if (fin.value != null && fin.value != "") {
	    	vaFiles.push(fin.file);
	    	dsAttcFileNo.addRowData({"attcFileNo" : dmParam.getValue("strAttcFileNo" + (i + 1))});
	    }
    }
    
    util.Submit.addFileParameter(app, "subSaveOrganizationDetail", vaFiles);
    
    util.Submit.send(app, "subSaveOrganizationDetail", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        util.Msg.alert(app, "저장되었습니다.", null, function(){
             app.close();
         });
        
    });
}


/*
 * "접기" 아웃풋(opt53)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt53Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Output
	 */
	//var opt53 = e.control;
	
	var opt53 = app.lookup("opt53");
	
	var grpData2 = app.lookup("grpData2");
	
	if (opt53.value == "-") {
		//grpData2.visible = false;
	} else {
		//grpData2.visible = true;
	}
	
	if (grpData2.visible) {
		opt53.value = "-";
	} else {
		opt53.value = "+";
	}
}


/*
 * "접기" 아웃풋(opt54)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt54Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Output
	 */
	//var opt54 = e.control;
	
	var opt54 = app.lookup("opt54");
	
	var grpData3 = app.lookup("grpData3");
	
	if (opt54.value == "-") {
		//grpData3.visible = false;
	} else {
		//grpData3.visible = true;
	}
	
	if (grpData3.visible) {
		opt54.value = "-";
	} else {
		opt54.value = "+";
	}
}



/*
 * "취소" 버튼(btnFileCancel1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel1 = e.control;
	
	var fin1 = app.lookup("fin1");
	fin1.value = null;
}


/*
 * "취소" 버튼(btnFileCancel2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel2 = e.control;
	
	var fin2 = app.lookup("fin2");
	fin2.value = null;
}


/*
 * "취소" 버튼(btnFileCancel3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel3 = e.control;
	
	var fin3 = app.lookup("fin3");
	fin3.value = null;
}


/*
 * "취소" 버튼(btnFileCancel4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel4Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel4 = e.control;
	
	var fin4 = app.lookup("fin4");
	fin4.value = null;
}


/*
 * "취소" 버튼(btnFileCancel5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel5Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel5 = e.control;
	
	var fin5 = app.lookup("fin5");
	fin5.value = null;
}


/*
 * "취소" 버튼(btnFileCancel6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel6Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel6 = e.control;
	
	var fin6 = app.lookup("fin6");
	fin6.value = null;
}


/*
 * "취소" 버튼(btnFileCancel7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel7Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel7 = e.control;
	
	var fin7 = app.lookup("fin7");
	fin7.value = null;
}


/*
 * "취소" 버튼(btnFileCancel8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel8Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel8 = e.control;
	
	var fin8 = app.lookup("fin8");
	fin8.value = null;
}


/*
 * "취소" 버튼(btnFileCancel9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel9Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel9 = e.control;
	
	var fin9 = app.lookup("fin9");
	fin9.value = null;
}


/*
 * "취소" 버튼(btnFileCancel10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel10Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel10 = e.control;
	
	var fin10 = app.lookup("fin10");
	fin10.value = null;
}


/*
 * "취소" 버튼(btnFileCancel11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileCancel11Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileCancel11 = e.control;
	
	var fin11 = app.lookup("fin11");
	fin11.value = null;
}


/*
 * "다운" 버튼(btnFileDown1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown1 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown2 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown3 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown4Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown4 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown5Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown5 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown6Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown6 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown7Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown7 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown8Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown8 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown9Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown9 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown10Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown10 = e.control;
	
}


/*
 * "다운" 버튼(btnFileDown11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDown11Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDown11 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete1 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete2 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete3 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete4Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete4 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete5Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete5 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete6Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete6 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete7Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete7 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete8Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete8 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete9Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete9 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete10Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete10 = e.control;
	
}


/*
 * "삭제" 버튼(btnFileDelete11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileDelete11Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnFileDelete11 = e.control;
	
}


/*
 * "선택하기" 아웃풋(opt31)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt31Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var opt31 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("ORG_CODE");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("ORG_CODE");
    var orgName = dmOrgDetail.getValue("ORG_NAME");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 600, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        util.Submit.send(app, "subOrganizationDetail", function(){
            //app.lookup("grpData").redraw();
        });
        
    }, {"orgCode" : orgCode, "orgName" : orgName});
    
}
