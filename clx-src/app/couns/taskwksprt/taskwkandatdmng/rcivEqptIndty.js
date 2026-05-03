/************************************************
 * @파일명 : rcivEqptIndty.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 10. 오후 4:00:00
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

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else if (psStatus == "fail") {
			    
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			
            // cmnsinglefileuploadweb1에 바인딩된 정보를 바탕으로 DB에서 해당하는 데이터 가져오기
            app.lookup("cmnsinglefileuploadweb1").getFiles();
            
            // 서명첨부파일이 존재하면 서명사진 로드 존재하지 않으면 개인정보수정하기 버튼 visible=true
            var hasSignYn = app.lookup("dmSearch").getValue("ATCMFL_CNT");
            console.log(hasSignYn);
			var layoutgrp2 = app.lookup('grp2').getLayout(); //2개의 구획이 있음 - 사진/개인정보수정버튼
			if(hasSignYn=='1'){
				layoutgrp2.setColumnVisible(0, true);
				layoutgrp2.setColumnVisible(1, false);
			}else{
				layoutgrp2.setColumnVisible(0, false);
				layoutgrp2.setColumnVisible(1, true);
			}
			
			util.Control.redraw(app, "grpData");
            app.lookup("grd1").clearSelection();
            app.lookup("ipb1").focus();
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
    
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
	    
	    app.lookup('dmSearch').reset();
        app.lookup("cmnmultifileuploadweb1").removeAllFiles();
        // cmnsinglefileuploadweb1 & cmnimageviewer1 clear 하기
        app.lookup("cmnsinglefileuploadweb1").removeAllFiles();
        app.lookup("cmnimageviewer1").removeAllViewImage();
            
		if(pbSuccess){
			doList("save");
		} else {
		    doList("fail");
		}
		
	});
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
			app.lookup('cbg1').redraw();
		}else{
			console.log('onLoad Error!!');
		}
	});
	
	doList();
	
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
    var searchinputAddr2 = e.control;
    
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
            
            var searchinputAddr = app.lookup("searchinputAddr2");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail2");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno2");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            //var cmb4 = app.lookup("cmb6");
            //var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
//            for (var i=0; i < cmb4Items.length; i++) {
//                if ((tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() == cmb4Items[i].label.trim()) {
//                    cmb4.value = cmb4Items[i].value;
//                    break;
//                }
//            }
        }
    });
    
}

/*
 * "등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
	var btn4 = e.control;
	
	if(!util.validate(app, "ipb1")) return false;
	if(!util.validate(app, "cbg1")) return false;
//	if(!util.validate(app, "dti1")) return false;
	if(!util.validate(app, "dti2")) return false;
	if(!util.validate(app, "searchinputAddr2")) return false;
	
	var vcfld = app.lookup('cmnmultifileuploadweb1');
	if(vcfld.isFileModified()){
		vcfld.send(function(){
			doSave();
		});
	}else{
		doSave();
	}
	
}

/*
 * "개인정보 수정하기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	//openDetailPopup();
	util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "회원정보수정", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
          if (typeof pcEmb.isFloated == "function") {
              pcEmb.ready(function() {
                  pcEmb.setAppProperties({
                      "type": "CREATE"
                  });
              })
          } else {
              pcEmb.setAppProperties({
                  "type": "CREATE"
              });
          }
      });
	
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb1FileChange(e){
    var cmnsinglefileuploadweb1 = e.control;
    
    var vaNewFile = cmnsinglefileuploadweb1.getFileList();
    app.lookup("cmnimageviewer1").addViewImage(vaNewFile);
}

/*
 * value-change 발생시 다음 컨트롤로 focus 이동 function
 */
function onCtrlValueChange(e){
    var vsCtrl = e.control;
    
    console.log(vsCtrl);
    console.log(vsCtrl.value);
    console.log(vsCtrl.id);
    
    vsCtrl.focusNext();

}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg1SelectionChange(e){
    var cbg1 = e.control;
 
    cbg1.focusNext();   
}
